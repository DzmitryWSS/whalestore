import { CoursePickerDto, CreateProductDto, HelpDto, RepairRequestDto, TradeInDto, UpdateVariantDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService } from 'src/file/file.service';
import { OrderService } from 'src/bot/bot.service';
import { OrderService2 } from 'src/bot/bot2.service';
import { SectionsService } from 'src/sections/sections.service';
export declare class ProductService {
    private prisma;
    private fileService;
    private tgOrder;
    private tgOrder2;
    private sections;
    constructor(prisma: PrismaService, fileService: FileService, tgOrder: OrderService, tgOrder2: OrderService2, sections: SectionsService);
    private toId;
    sendRepairRequest(dto: RepairRequestDto): Promise<{
        ok: boolean;
    }>;
    sendTradeInRequest(data: TradeInDto): Promise<{
        ok: boolean;
    }>;
    create(createProductDto: CreateProductDto, files?: Express.Multer.File[]): Promise<{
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
    getProductsByCategoryId(page: number, limit: number, categoryId: number): Promise<{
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
    findOne(id: number): Promise<{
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
    update(id: number, updateProductDto: UpdateProductDto, files?: Express.Multer.File[]): Promise<{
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
    remove(id: number): Promise<{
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
    sendOrderToEmail2(userId: string, body: {
        products: {
            count: number;
            product: any;
        }[];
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
        products: {
            count: number;
            product: any;
            selectedVariant?: any;
            selectedColor?: any;
            selectedSimtype?: any;
            variantInfo?: {
                memory?: string;
                color?: string;
                diagonal?: string;
                size?: string;
                simType?: string;
            };
        }[];
        totalPrice: number;
        fio: string;
        email: string;
        phone: string;
        address: string;
        deltype: string;
        variantDetails?: any;
    }): Promise<{
        success: boolean;
        orderId: any;
        message: string;
    }>;
    getProductsByCategorySlug(page: number, limit: number, slug: string): Promise<{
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
    sendOrderToEmail3(userId: string, product: {
        count: number;
        product: any;
    }, totalPrice: number): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        products: import("@prisma/client/runtime/library").JsonValue;
        totalSum: number;
        userId: string | null;
    }>;
    sendOrderToEmail(product: {
        count: number;
        product: any;
    }, totalPrice: number, fio: string, phone: string, email: string, memory: string, color: string): Promise<void>;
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
    removeImage(variantId: string, imageId: string): Promise<{
        success: boolean;
        message: string;
        variantId: string;
        imageId: string;
        remainingImages: number;
    }>;
    updateVariant(variantId: string, dto: UpdateVariantDto): Promise<{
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
    sendHelpForm(data: HelpDto): Promise<void>;
    removeProductVariant(id: string): Promise<{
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
    sendCoursePicker(dto: CoursePickerDto): Promise<void>;
    private escapeXml;
    getYandexFeed(): Promise<string>;
    getCsvFeed(): Promise<string>;
}
