export type PLVariant = {
    id: string;
    mem: string;
    color: string;
    price: number;
    available: boolean;
    sims: {
        id: string;
        name: string;
        price: number | null;
    }[];
};
export type PLProduct = {
    id: number;
    title: string;
    variants: PLVariant[];
};
export type PLRow = {
    line: string;
    price: number;
    productId: number | null;
    productTitle: string;
    mem: string;
    color: string;
    esim: boolean;
    status: 'chg' | 'new' | 'same' | 'unk';
    variantId?: string;
    simId?: string;
    current?: number;
};
export declare const norm: (s: string) => string;
export declare const aliasMap: (aliases?: string) => Record<string, string>;
export declare function parsePricelist(text: string, products: PLProduct[], opts?: {
    aliases?: string;
    markup?: number;
}): PLRow[];
