"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unsafeSvgReason = exports.detectImage = void 0;
const startsWith = (b, sig, at = 0) => b.length >= at + sig.length && sig.every((v, i) => b[at + i] === v);
const detectImage = (b) => {
    if (!Buffer.isBuffer(b) || b.length < 12)
        return null;
    if (startsWith(b, [0xff, 0xd8, 0xff]))
        return { ext: 'jpg', mime: 'image/jpeg' };
    if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
        return { ext: 'png', mime: 'image/png' };
    if (startsWith(b, [0x47, 0x49, 0x46, 0x38]) && (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61)
        return { ext: 'gif', mime: 'image/gif' };
    if (startsWith(b, [0x52, 0x49, 0x46, 0x46]) && startsWith(b, [0x57, 0x45, 0x42, 0x50], 8))
        return { ext: 'webp', mime: 'image/webp' };
    if (startsWith(b, [0x66, 0x74, 0x79, 0x70], 4) && ['avif', 'avis'].includes(b.subarray(8, 12).toString('latin1')))
        return { ext: 'avif', mime: 'image/avif' };
    if (looksLikeSvg(b))
        return { ext: 'svg', mime: 'image/svg+xml' };
    return null;
};
exports.detectImage = detectImage;
const looksLikeSvg = (b) => /^\s*(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(b.subarray(0, 2048).toString('utf8').replace(/^﻿/, ''));
const SVG_FORBIDDEN = [
    [/<\s*script/i, 'script'],
    [/<\s*(foreignObject|iframe|embed|object|audio|video|animate|set)\b/i, 'active element'],
    [/\son[a-z]+\s*=/i, 'event handler'],
    [/javascript\s*:|vbscript\s*:/i, 'script URL'],
    [/<!ENTITY|<!DOCTYPE[^>]*\[/i, 'entity declaration'],
    [/@import/i, 'external stylesheet'],
];
const SAFE_REF = /^(#|data:image\/(png|jpe?g|gif|webp|avif);base64,)/i;
const unsafeSvgReason = (b) => {
    const text = b.toString('utf8');
    for (const [re, why] of SVG_FORBIDDEN)
        if (re.test(text))
            return why;
    for (const m of text.matchAll(/\b(?:xlink:)?href\s*=\s*(["'])(.*?)\1/gis))
        if (!SAFE_REF.test(m[2].trim()))
            return 'external reference';
    for (const m of text.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gis))
        if (!SAFE_REF.test(m[2].trim()))
            return 'external reference';
    return null;
};
exports.unsafeSvgReason = unsafeSvgReason;
//# sourceMappingURL=file-type.js.map