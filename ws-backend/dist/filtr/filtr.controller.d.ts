import { FiltrService } from './filtr.service';
export declare class FiltrController {
    private readonly filtrService;
    constructor(filtrService: FiltrService);
    filterProducts(body: any): Promise<{
        minPrice: number;
        category: {
            order: number;
            id: number;
            name: string;
            createdAt: Date;
            slug: string | null;
            icon: string | null;
            hidden: boolean;
            allLabel: string | null;
        };
        brand: {
            id: number;
            name: string;
            createdAt: Date;
        };
        condition: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        };
        variants: ({
            memory: {
                id: number;
                name: string;
                createdAt: Date;
            };
            simType: {
                id: string;
                name: string;
            };
            color: {
                hex: string | null;
                id: number;
                name: string;
                createdAt: Date;
                updatedAt: Date;
            };
            simTypes: ({
                simType: {
                    id: string;
                    name: string;
                };
            } & {
                id: string;
                simTypeId: string;
                price: number | null;
                productVariantId: string;
            })[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            simTypeId: string | null;
            price: number;
            memoryId: number;
            oldPrice: number | null;
            discount: number | null;
            isAvailable: boolean;
            colorId: number;
            images: import("@prisma/client/runtime/library").JsonValue | null;
            diagonal: string | null;
            size: string | null;
            description: string | null;
            productId: number;
        })[];
        model: {
            id: number;
            name: string;
            createdAt: Date;
        };
        id: number;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        slug: string;
        isAvailable: boolean;
        diagonal: string | null;
        size: string | null;
        description: string | null;
        rating: number | null;
        isNew: boolean;
        isHit: boolean;
        isHero: boolean;
        isBt: boolean;
        article: string | null;
        brandId: number;
        categoryId: number;
        subgroupId: number | null;
        type: string | null;
        class: string | null;
        line: string | null;
        series: string | null;
        system: string | null;
        version: string | null;
        screenType: string | null;
        resolution: string | null;
        refreshRate: string | null;
        density: string | null;
        brightness: string | null;
        glass: string | null;
        aod: string | null;
        akb: string | null;
        conditionId: string | null;
        modelId: number | null;
    }[]>;
    getFilterData(slug: string, modelId?: string, brandId?: string): Promise<{
        category: {
            count: number;
            order: number;
            id: number;
            name: string;
            createdAt: Date;
            slug: string | null;
            icon: string | null;
            hidden: boolean;
            allLabel: string | null;
        }[];
        brand: {
            count: number;
            id: number;
            name: string;
            createdAt: Date;
        }[];
        condition: {
            count: number;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
        model: {
            count: number;
            id: number;
            name: string;
            createdAt: Date;
        }[];
        simType: {
            count: number;
            id: string;
            name: string;
        }[];
        availableCount: number;
    }>;
    getBrandsAndModelsByCategory(categoryId: string): Promise<{
        brand: string;
        id: number;
        models: {
            id: number;
            name: string;
        }[];
    }[]>;
    getBestOffers(): Promise<{
        sales: ({
            category: {
                id: number;
                name: string;
            };
            brand: {
                id: number;
                name: string;
            };
            condition: {
                id: string;
                name: string;
            };
            variants: ({
                memory: {
                    id: number;
                    name: string;
                    createdAt: Date;
                };
                color: {
                    hex: string | null;
                    id: number;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                };
                simTypes: ({
                    simType: {
                        id: string;
                        name: string;
                    };
                } & {
                    id: string;
                    simTypeId: string;
                    price: number | null;
                    productVariantId: string;
                })[];
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                simTypeId: string | null;
                price: number;
                memoryId: number;
                oldPrice: number | null;
                discount: number | null;
                isAvailable: boolean;
                colorId: number;
                images: import("@prisma/client/runtime/library").JsonValue | null;
                diagonal: string | null;
                size: string | null;
                description: string | null;
                productId: number;
            })[];
            model: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            slug: string;
            isAvailable: boolean;
            diagonal: string | null;
            size: string | null;
            description: string | null;
            rating: number | null;
            isNew: boolean;
            isHit: boolean;
            isHero: boolean;
            isBt: boolean;
            article: string | null;
            brandId: number;
            categoryId: number;
            subgroupId: number | null;
            type: string | null;
            class: string | null;
            line: string | null;
            series: string | null;
            system: string | null;
            version: string | null;
            screenType: string | null;
            resolution: string | null;
            refreshRate: string | null;
            density: string | null;
            brightness: string | null;
            glass: string | null;
            aod: string | null;
            akb: string | null;
            conditionId: string | null;
            modelId: number | null;
        })[];
        hits: ({
            category: {
                id: number;
                name: string;
            };
            brand: {
                id: number;
                name: string;
            };
            condition: {
                id: string;
                name: string;
            };
            variants: ({
                memory: {
                    id: number;
                    name: string;
                    createdAt: Date;
                };
                color: {
                    hex: string | null;
                    id: number;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                };
                simTypes: ({
                    simType: {
                        id: string;
                        name: string;
                    };
                } & {
                    id: string;
                    simTypeId: string;
                    price: number | null;
                    productVariantId: string;
                })[];
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                simTypeId: string | null;
                price: number;
                memoryId: number;
                oldPrice: number | null;
                discount: number | null;
                isAvailable: boolean;
                colorId: number;
                images: import("@prisma/client/runtime/library").JsonValue | null;
                diagonal: string | null;
                size: string | null;
                description: string | null;
                productId: number;
            })[];
            model: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            slug: string;
            isAvailable: boolean;
            diagonal: string | null;
            size: string | null;
            description: string | null;
            rating: number | null;
            isNew: boolean;
            isHit: boolean;
            isHero: boolean;
            isBt: boolean;
            article: string | null;
            brandId: number;
            categoryId: number;
            subgroupId: number | null;
            type: string | null;
            class: string | null;
            line: string | null;
            series: string | null;
            system: string | null;
            version: string | null;
            screenType: string | null;
            resolution: string | null;
            refreshRate: string | null;
            density: string | null;
            brightness: string | null;
            glass: string | null;
            aod: string | null;
            akb: string | null;
            conditionId: string | null;
            modelId: number | null;
        })[];
        news: ({
            category: {
                id: number;
                name: string;
            };
            brand: {
                id: number;
                name: string;
            };
            condition: {
                id: string;
                name: string;
            };
            variants: ({
                memory: {
                    id: number;
                    name: string;
                    createdAt: Date;
                };
                color: {
                    hex: string | null;
                    id: number;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                };
                simTypes: ({
                    simType: {
                        id: string;
                        name: string;
                    };
                } & {
                    id: string;
                    simTypeId: string;
                    price: number | null;
                    productVariantId: string;
                })[];
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                simTypeId: string | null;
                price: number;
                memoryId: number;
                oldPrice: number | null;
                discount: number | null;
                isAvailable: boolean;
                colorId: number;
                images: import("@prisma/client/runtime/library").JsonValue | null;
                diagonal: string | null;
                size: string | null;
                description: string | null;
                productId: number;
            })[];
            model: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            slug: string;
            isAvailable: boolean;
            diagonal: string | null;
            size: string | null;
            description: string | null;
            rating: number | null;
            isNew: boolean;
            isHit: boolean;
            isHero: boolean;
            isBt: boolean;
            article: string | null;
            brandId: number;
            categoryId: number;
            subgroupId: number | null;
            type: string | null;
            class: string | null;
            line: string | null;
            series: string | null;
            system: string | null;
            version: string | null;
            screenType: string | null;
            resolution: string | null;
            refreshRate: string | null;
            density: string | null;
            brightness: string | null;
            glass: string | null;
            aod: string | null;
            akb: string | null;
            conditionId: string | null;
            modelId: number | null;
        })[];
        used: ({
            category: {
                id: number;
                name: string;
            };
            brand: {
                id: number;
                name: string;
            };
            condition: {
                id: string;
                name: string;
            };
            variants: ({
                memory: {
                    id: number;
                    name: string;
                    createdAt: Date;
                };
                color: {
                    hex: string | null;
                    id: number;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                };
                simTypes: ({
                    simType: {
                        id: string;
                        name: string;
                    };
                } & {
                    id: string;
                    simTypeId: string;
                    price: number | null;
                    productVariantId: string;
                })[];
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                simTypeId: string | null;
                price: number;
                memoryId: number;
                oldPrice: number | null;
                discount: number | null;
                isAvailable: boolean;
                colorId: number;
                images: import("@prisma/client/runtime/library").JsonValue | null;
                diagonal: string | null;
                size: string | null;
                description: string | null;
                productId: number;
            })[];
            model: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            slug: string;
            isAvailable: boolean;
            diagonal: string | null;
            size: string | null;
            description: string | null;
            rating: number | null;
            isNew: boolean;
            isHit: boolean;
            isHero: boolean;
            isBt: boolean;
            article: string | null;
            brandId: number;
            categoryId: number;
            subgroupId: number | null;
            type: string | null;
            class: string | null;
            line: string | null;
            series: string | null;
            system: string | null;
            version: string | null;
            screenType: string | null;
            resolution: string | null;
            refreshRate: string | null;
            density: string | null;
            brightness: string | null;
            glass: string | null;
            aod: string | null;
            akb: string | null;
            conditionId: string | null;
            modelId: number | null;
        })[];
        hero: {
            category: {
                id: number;
                name: string;
            };
            brand: {
                id: number;
                name: string;
            };
            variants: ({
                memory: {
                    id: number;
                    name: string;
                    createdAt: Date;
                };
                color: {
                    hex: string | null;
                    id: number;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                };
                simTypes: ({
                    simType: {
                        id: string;
                        name: string;
                    };
                } & {
                    id: string;
                    simTypeId: string;
                    price: number | null;
                    productVariantId: string;
                })[];
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                simTypeId: string | null;
                price: number;
                memoryId: number;
                oldPrice: number | null;
                discount: number | null;
                isAvailable: boolean;
                colorId: number;
                images: import("@prisma/client/runtime/library").JsonValue | null;
                diagonal: string | null;
                size: string | null;
                description: string | null;
                productId: number;
            })[];
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            slug: string;
            isAvailable: boolean;
            diagonal: string | null;
            size: string | null;
            description: string | null;
            rating: number | null;
            isNew: boolean;
            isHit: boolean;
            isHero: boolean;
            isBt: boolean;
            article: string | null;
            brandId: number;
            categoryId: number;
            subgroupId: number | null;
            type: string | null;
            class: string | null;
            line: string | null;
            series: string | null;
            system: string | null;
            version: string | null;
            screenType: string | null;
            resolution: string | null;
            refreshRate: string | null;
            density: string | null;
            brightness: string | null;
            glass: string | null;
            aod: string | null;
            akb: string | null;
            conditionId: string | null;
            modelId: number | null;
        };
    }>;
    isHasProduct(slug: string): Promise<boolean>;
    cleanAllSimTypeIdProducts(): Promise<string>;
    filtrByVarianstSimTypeProducts(simtypeId: string): Promise<{
        data: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            slug: string;
            isAvailable: boolean;
            diagonal: string | null;
            size: string | null;
            description: string | null;
            rating: number | null;
            isNew: boolean;
            isHit: boolean;
            isHero: boolean;
            isBt: boolean;
            article: string | null;
            brandId: number;
            categoryId: number;
            subgroupId: number | null;
            type: string | null;
            class: string | null;
            line: string | null;
            series: string | null;
            system: string | null;
            version: string | null;
            screenType: string | null;
            resolution: string | null;
            refreshRate: string | null;
            density: string | null;
            brightness: string | null;
            glass: string | null;
            aod: string | null;
            akb: string | null;
            conditionId: string | null;
            modelId: number | null;
        }[];
    }>;
}
