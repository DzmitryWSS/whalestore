import { NextResponse } from 'next/server';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { MAX_PIXELS, MediaError, fetchMedia, validateMediaUrl } from '@/lib/server-media';
import { clientIp, hit } from '@/lib/server-rate-limit';

// Product photos are shot on a white background. This route removes it (flood fill of the near-white area
// that touches the image border) and returns a transparent WebP, cached on disk like /api/image-optimize.
const CACHE_DIR = path.join(process.cwd(), '.next', 'cache', 'cutout-images');
const MAX_SIDE = 900;
const HQ_SIDE = 1200;
const BG_MIN = 238; // every channel at least this bright => background candidate
const EDGE_RAMP = 40; // anti-aliased edge pixels fade out over this brightness range

const isBg = (d, i) => d[i + 3] < 8 || (d[i] >= BG_MIN && d[i + 1] >= BG_MIN && d[i + 2] >= BG_MIN);

async function cutout(buffer, hq = false) {
    // hq: the small shot is enlarged BEFORE the background is cut, so the edge is found on a finer grid (no stair-steps), then feathered
    const { data, info } = await sharp(buffer, { limitInputPixels: MAX_PIXELS })
        .resize(hq
            ? { width: HQ_SIDE, height: HQ_SIDE, fit: 'inside', kernel: 'lanczos3' }
            : { width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info;
    const bg = new Uint8Array(w * h);
    const stack = [];
    const push = (x, y) => {
        const p = y * w + x;
        if (!bg[p] && isBg(data, p * 4)) { bg[p] = 1; stack.push(p); }
    };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (stack.length) {
        const p = stack.pop();
        const x = p % w, y = (p / w) | 0;
        if (x > 0) push(x - 1, y);
        if (x < w - 1) push(x + 1, y);
        if (y > 0) push(x, y - 1);
        if (y < h - 1) push(x, y + 1);
    }
    for (let p = 0; p < w * h; p++) {
        const i = p * 4;
        if (bg[p]) { data[i + 3] = 0; continue; }
        const x = p % w, y = (p / w) | 0;
        const nearBg = (x > 0 && bg[p - 1]) || (x < w - 1 && bg[p + 1]) || (y > 0 && bg[p - w]) || (y < h - 1 && bg[p + w]);
        if (nearBg) {
            const m = Math.min(data[i], data[i + 1], data[i + 2]);
            data[i + 3] = Math.max(0, Math.min(255, Math.round(((BG_MIN + 12 - m) / EDGE_RAMP) * 255)));
        }
    }
    if (hq) feather(data, w, h);
    return sharp(data, { raw: { width: w, height: h, channels: 4 } }).webp(hq ? { quality: 95, alphaQuality: 100 } : { quality: 85, alphaQuality: 95 }).toBuffer();
}

// two passes of a 3×3 blur on the alpha channel only: a soft anti-aliased edge instead of a hard, jagged one
function feather(data, w, h) {
    const a = new Uint8Array(w * h);
    const b = new Uint8Array(w * h);
    for (let p = 0; p < w * h; p++) a[p] = data[p * 4 + 3];
    for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                let sum = 0, n = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    const yy = y + dy;
                    if (yy < 0 || yy >= h) continue;
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = x + dx;
                        if (xx < 0 || xx >= w) continue;
                        sum += a[yy * w + xx]; n++;
                    }
                }
                b[y * w + x] = Math.round(sum / n);
            }
        }
        a.set(b);
    }
    for (let p = 0; p < w * h; p++) data[p * 4 + 3] = a[p];
}

// hq=1 (the big home tile): the shot is enlarged and cut at high resolution (see cutout), then only the empty margins are trimmed
const trimMargins = (webp) => sharp(webp).trim({ threshold: 2 }).webp({ quality: 95, alphaQuality: 100 }).toBuffer();

export async function GET(request) {
    // only our own media files: https + the API host + /image/<file> (see lib/server-media.js)
    let media;
    try {
        media = validateMediaUrl(new URL(request.url).searchParams.get('url'));
    } catch {
        return new NextResponse('Bad url parameter', { status: 400 });
    }

    const headers = { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' };
    const hq = new URL(request.url).searchParams.get('hq') === '1';
    const file = path.join(CACHE_DIR, `${crypto.createHash('md5').update(media.href + (hq ? '#hq2' : '')).digest('hex')}.webp`);
    try {
        if (fs.existsSync(file)) return new NextResponse(fs.readFileSync(file), { status: 200, headers });
        // only cache misses cost a download and a pixel pass: limit them per client
        const rl = hit(`cutout:${clientIp(request.headers)}`, 60, 60_000);
        if (!rl.ok) return new NextResponse('Too many requests', { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } });
        const source = await fetchMedia(media);
        const out = hq ? await trimMargins(await cutout(source, true)) : await cutout(source);
        fs.mkdirSync(CACHE_DIR, { recursive: true });
        fs.promises.writeFile(file, out).catch(err => console.error('Failed to write cutout cache:', err.message));
        return new NextResponse(out, { status: 200, headers });
    } catch (err) {
        console.error('Cutout failed:', media.href, err instanceof MediaError ? err.code : err.message);
        if (err instanceof MediaError && err.code === 'blocked_address') return new NextResponse('Bad gateway', { status: 502 });
        return NextResponse.redirect(media.href); // validated above: always our own media host
    }
}
