import { NextResponse } from 'next/server';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { MAX_PIXELS, MediaError, fetchMedia, validateMediaUrl } from '@/lib/server-media';
import { clientIp, hit } from '@/lib/server-rate-limit';

// Local disk cache directory for optimized images
const CACHE_DIR = path.join(process.cwd(), '.next', 'cache', 'proxy-images');
const WIDTHS = [320, 480, 600, 800, 1200]; // the cache has a fixed number of variants per photo
const QUALITY = 80;
const HEADERS = { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' };

const snapWidth = (raw) => {
    const w = parseInt(raw || '600', 10);
    return WIDTHS.find((x) => x >= (Number.isFinite(w) ? w : 600)) || WIDTHS[WIDTHS.length - 1];
};

export async function GET(request) {
    const { searchParams } = new URL(request.url);

    // only our own media files: https + the API host + /image/<file> (see lib/server-media.js)
    let media;
    try {
        media = validateMediaUrl(searchParams.get('url'));
    } catch {
        return new NextResponse('Bad url parameter', { status: 400 });
    }
    const width = snapWidth(searchParams.get('w'));

    const hash = crypto.createHash('md5').update(`${media.href}-${width}-${QUALITY}`).digest('hex');
    const cacheFilePath = path.join(CACHE_DIR, `${hash}.webp`);

    try {
        // 1. Serve from disk cache if exists
        if (fs.existsSync(cacheFilePath)) {
            return new NextResponse(fs.readFileSync(cacheFilePath), { status: 200, headers: HEADERS });
        }

        // 2. Only cache misses cost a download and a decode: limit them per client
        const rl = hit(`img:${clientIp(request.headers)}`, 120, 60_000);
        if (!rl.ok) return new NextResponse('Too many requests', { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } });

        // 3. Fetch (no redirects, public addresses only, size and time limits) and convert to WebP
        const source = await fetchMedia(media);
        const optimizedBuffer = await sharp(source, { limitInputPixels: MAX_PIXELS })
            .resize({ width, withoutEnlargement: true })
            .webp({ quality: QUALITY })
            .toBuffer();

        // 4. Save to disk cache asynchronously
        fs.mkdirSync(CACHE_DIR, { recursive: true });
        fs.promises.writeFile(cacheFilePath, optimizedBuffer).catch(err => {
            console.error('Failed to write image cache:', err.message);
        });

        return new NextResponse(optimizedBuffer, { status: 200, headers: HEADERS });
    } catch (err) {
        console.error('Image optimization failed:', media.href, err instanceof MediaError ? err.code : err.message);
        // a blocked address is an attack or a broken setup, not a reason to send the visitor anywhere
        if (err instanceof MediaError && err.code === 'blocked_address') return new NextResponse('Bad gateway', { status: 502 });
        // Fallback: the original photo — the address was validated above, it is always our own media host
        return NextResponse.redirect(media.href);
    }
}
