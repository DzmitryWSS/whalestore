export declare class PromoDto {
    code: string;
    type: 'RUB' | 'PCT';
    value: number;
    minSum?: number;
    until?: string | null;
    limit?: number;
    on?: boolean;
}
export declare class PromoPatchDto {
    code?: string;
    type?: 'RUB' | 'PCT';
    value?: number;
    minSum?: number;
    until?: string | null;
    limit?: number;
    on?: boolean;
}
export declare class PromoCheckDto {
    code: string;
    sum: number;
}
export declare class CampaignDto {
    title: string;
    text?: string;
    link?: string;
    place?: 'HERO' | 'PROMO';
    from?: string | null;
    to?: string | null;
    on?: boolean;
}
