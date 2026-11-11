export declare class ReviewDto {
    productName: string;
    productSlug?: string;
    author: string;
    rating: number;
    text: string;
    website?: string;
}
export declare class QuestionDto {
    productName: string;
    productSlug?: string;
    question: string;
    phone?: string;
    name?: string;
    website?: string;
}
export declare class ModerateDto {
    status?: 'PENDING' | 'PUBLISHED' | 'HIDDEN';
    reply?: string;
    answer?: string;
}
export declare class WatchDto {
    kind: 'STOCK' | 'PRICE';
    productName: string;
    productSlug?: string;
    variant?: string;
    phone: string;
    website?: string;
}
export declare class WatchPatchDto {
    done: boolean;
}
