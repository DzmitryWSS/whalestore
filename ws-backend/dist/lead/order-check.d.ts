export declare const ROUND_STEP = 10;
export declare const PAY_MARKUP: Record<string, number>;
export declare const markupPrice: (cash: number, pct: number) => number;
export type DbVariant = {
    id: string;
    productId: number;
    price: number;
    simTypes: {
        id: string;
        price: number | null;
    }[];
};
export type PricedLine = {
    price: number;
    count: number;
};
export declare const priceLine: (line: any, variants: Map<string, DbVariant>) => PricedLine;
export declare const payKey: (payload: any) => string;
export declare const expectedGoods: (lines: PricedLine[], pay: string) => number;
export declare const coversGoods: (paid: number, reductions: number, goods: number, tolerance?: number) => boolean;
