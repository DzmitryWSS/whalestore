declare class VariantImageDto {
    id: any;
    path: string;
    alt?: string;
}
declare class ProductVariantSimTypeDto {
    simTypeId: string;
    price?: number;
}
declare class ProductVariantDto {
    id?: string;
    memoryId: number;
    price?: number;
    oldPrice?: number;
    discount?: number;
    isAvailable?: any;
    stock?: number;
    colorId: any;
    images?: VariantImageDto[];
    diagonal?: string;
    size?: string;
    simTypes?: ProductVariantSimTypeDto[];
    description?: string;
}
export declare class CreateProductDto {
    title: string;
    rating?: number;
    isAvailable?: any;
    isNew?: any;
    isHit?: any;
    isHero?: any;
    isBt?: any;
    article?: string;
    description?: string;
    brandId: number;
    categoryId: number;
    subgroupId?: any;
    type?: string;
    class?: string;
    line?: string;
    series?: string;
    system?: string;
    version?: string;
    diagonal?: string;
    size?: string;
    screenType?: string;
    resolution?: string;
    refreshRate?: string;
    density?: string;
    brightness?: string;
    glass?: string;
    aod?: string;
    akb?: string;
    conditionId?: string;
    modelId?: number;
    colorId?: number;
    variants?: ProductVariantDto[];
}
export declare class UpdateVariantDto {
    price?: number;
    oldPrice?: number | null;
    discount?: number | null;
    isAvailable?: boolean;
    stock?: number;
    colorId: any;
    images?: VariantImageDto[];
    diagonal?: string;
    size?: string;
    simTypes?: ProductVariantSimTypeDto[];
    description?: string;
}
export declare class UpdateProductDto extends CreateProductDto {
}
export declare class HelpDto {
    name: string;
    phone: string;
    consent: boolean;
}
export declare class RepairRequestDto {
    name: string;
    phone: string;
    model: string;
    problem: string;
    previouslyServiced?: 'yes' | 'no';
    agreeToPrivacy: boolean;
}
export declare class TradeInDto {
    name: string;
    phone: string;
    tgUsername?: string;
    oldDevice?: string;
    productTitle?: string;
    productId?: number;
    consent: boolean;
}
export declare class CoursePickerDto {
    name: string;
    phone: string;
    consent: boolean;
}
export {};
