export type ImageKind = {
    ext: 'jpg' | 'png' | 'gif' | 'webp' | 'avif' | 'svg';
    mime: string;
};
export declare const detectImage: (b: Buffer) => ImageKind | null;
export declare const unsafeSvgReason: (b: Buffer) => string | null;
