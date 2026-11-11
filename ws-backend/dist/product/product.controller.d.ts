import { Response } from 'express';
import { ProductService } from './product.service';
import { CreateProductDto, HelpDto, RepairRequestDto, TradeInDto, UpdateVariantDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { OrderService } from 'src/bot/bot.service';
export declare class ProductController {
    private readonly productService;
    private tgOrder;
    constructor(productService: ProductService, tgOrder: OrderService);
    create(createProductDto: CreateProductDto, files: Express.Multer.File[]): Promise<{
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
    }>;
    sendHelp(dto: HelpDto): Promise<{
        message: string;
    }>;
    sendTradeInRequest(data: TradeInDto): Promise<{
        ok: boolean;
    }>;
    sendCoursePicker(req: Request): Promise<void>;
    repairRequest(dto: RepairRequestDto): Promise<{
        ok: boolean;
    }>;
    sendOrderToEmail2(userId: string, body: {
        products: any[];
        totalPrice: number;
        fio: string;
        email: string;
        phone: string;
        address: string;
        deltype: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        products: import("@prisma/client/runtime/library").JsonValue;
        totalSum: number;
        userId: string | null;
    }>;
    sendOrderToEmail4(body: {
        products: any[];
        totalPrice: number;
        fio: string;
        email: string;
        phone: string;
        address: string;
        deltype: string;
    }): Promise<{
        success: boolean;
        orderId: any;
        message: string;
    }>;
    searchProducts(query: string): Promise<({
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
    })[]>;
    findAll(page: number, limit: number): Promise<{
        data: ({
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
        })[];
        count: number;
    }>;
    getProductsByCategorySlug(slug: string, page: number, limit: number): Promise<{
        data: ({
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
        })[];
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
        count: number;
    }>;
    getProductsByCategoryId(categoryId: number, page: number, limit: number): Promise<{
        data: ({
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
        })[];
        count: number;
    }>;
    findOne(id: string): Promise<{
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
    }>;
    updateVariant(id: string, updateProductDto: UpdateVariantDto): Promise<{
        product: {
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
    }>;
    update(id: number, updateProductDto: UpdateProductDto, files: Express.Multer.File[]): Promise<{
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
    }>;
    removeVariant(id: string): Promise<{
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
    }>;
    removeImage(variantId: string, imageId: string): Promise<{
        success: boolean;
        message: string;
        variantId: string;
        imageId: string;
        remainingImages: number;
    }>;
    remove(id: string): Promise<{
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
    }>;
    findBySlug(slug: string): Promise<{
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
    }>;
    sendOrderToEmail3(userId: string, body: {
        product: any;
        totalPrice: number;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        products: import("@prisma/client/runtime/library").JsonValue;
        totalSum: number;
        userId: string | null;
    }>;
    sendOrderToEmail(body: {
        product: any;
        totalPrice: number;
        fio: string;
        phone: string;
        email: string;
        memory: string;
        color: string;
    }): Promise<void>;
    getFeedXml(): Promise<string>;
    getFeedYml(): Promise<string>;
    exportAll(res: Response): Promise<void>;
}
