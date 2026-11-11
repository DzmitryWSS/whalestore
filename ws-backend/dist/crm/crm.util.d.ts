export declare const digits: (p?: string | null) => string;
export declare const ORDER_STEPS: string[];
export declare const orderNo: (n: number) => string;
export declare const leadNo: (n: number) => string;
export declare const parseLines: (rows: any[]) => {
    name: string;
    qty: number;
    price: number;
    imei: string;
}[];
export declare const rowOf: (rows: any[], k: string) => string;
