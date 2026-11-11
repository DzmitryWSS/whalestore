"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FiltrService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let FiltrService = class FiltrService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getBrandsAndModelsByCategory(categoryId) {
        const brands = await this.prisma.brand.findMany({
            where: {
                products: {
                    some: {
                        categoryId: categoryId,
                        modelId: { not: null },
                    },
                },
            },
            include: {
                products: {
                    where: {
                        categoryId: categoryId,
                        modelId: { not: null },
                    },
                    include: {
                        model: true,
                    },
                },
            },
        });
        const result = brands.map((brand) => ({
            brand: brand.name,
            id: brand.id,
            models: Array.from(new Map(brand.products
                .filter((p) => p.model)
                .map((p) => [p.model.id, { id: p.model.id, name: p.model.name }])).values()),
        }));
        return result.filter((b) => b.models.length > 0);
    }
    async getBestOffers(limit = 8) {
        const usedCondition = await this.prisma.condition.findFirst({
            where: { name: 'Б/у' },
            select: { id: true },
        });
        const usedConditionId = usedCondition?.id || null;
        const [sales, hits, news, used, hero] = await Promise.all([
            this.prisma.product.findMany({
                orderBy: { createdAt: 'desc' },
                take: limit,
                include: {
                    brand: { select: { id: true, name: true } },
                    model: { select: { id: true, name: true } },
                    category: { select: { id: true, name: true } },
                    condition: { select: { id: true, name: true } },
                    variants: {
                        include: {
                            memory: true,
                            color: true,
                            simTypes: {
                                include: {
                                    simType: true,
                                },
                            },
                        },
                    },
                },
            }),
            this.prisma.product.findMany({
                where: { isHit: true },
                orderBy: { createdAt: 'desc' },
                take: limit,
                include: {
                    brand: { select: { id: true, name: true } },
                    model: { select: { id: true, name: true } },
                    category: { select: { id: true, name: true } },
                    condition: { select: { id: true, name: true } },
                    variants: {
                        include: {
                            memory: true,
                            color: true,
                            simTypes: {
                                include: {
                                    simType: true,
                                },
                            },
                        },
                    },
                },
            }),
            this.prisma.product.findMany({
                where: { isNew: true },
                orderBy: { createdAt: 'desc' },
                take: limit,
                include: {
                    brand: { select: { id: true, name: true } },
                    model: { select: { id: true, name: true } },
                    category: { select: { id: true, name: true } },
                    condition: { select: { id: true, name: true } },
                    variants: {
                        include: {
                            memory: true,
                            color: true,
                            simTypes: {
                                include: {
                                    simType: true,
                                },
                            },
                        },
                    },
                },
            }),
            this.prisma.product.findMany({
                where: { conditionId: usedConditionId },
                orderBy: { createdAt: 'desc' },
                take: limit,
                include: {
                    brand: { select: { id: true, name: true } },
                    model: { select: { id: true, name: true } },
                    category: { select: { id: true, name: true } },
                    condition: { select: { id: true, name: true } },
                    variants: {
                        include: {
                            memory: true,
                            color: true,
                            simTypes: {
                                include: {
                                    simType: true,
                                },
                            },
                        },
                    },
                },
            }),
            this.prisma.product.findFirst({
                where: { isHero: true },
                include: {
                    brand: { select: { id: true, name: true } },
                    category: { select: { id: true, name: true } },
                    variants: {
                        include: {
                            memory: true,
                            color: true,
                            simTypes: {
                                include: {
                                    simType: true,
                                },
                            },
                        },
                    },
                },
            }),
        ]);
        return { sales, hits, news, used, hero };
    }
    async getFilterData(slug, modelId, brandId) {
        try {
            const category = await this.prisma.category.findUnique({
                where: { slug },
                select: { id: true, name: true },
            });
            if (!category) {
                return {
                    category: [],
                    brand: [],
                    condition: [],
                    model: [],
                    simType: [],
                    availableCount: 0,
                };
            }
            let scopedBrandIds = undefined;
            if (brandId && Number.isFinite(brandId)) {
                scopedBrandIds = [brandId];
            }
            else if (modelId && Number.isFinite(modelId)) {
                const rows = await this.prisma.product.findMany({
                    where: { categoryId: category.id, modelId },
                    select: { brandId: true },
                    distinct: ['brandId'],
                });
                const ids = rows
                    .map((r) => r.brandId)
                    .filter((v) => Number.isFinite(v));
                if (ids.length)
                    scopedBrandIds = ids;
            }
            const productsForAvailable = await this.prisma.product.findMany({
                where: {
                    categoryId: category.id,
                    ...(scopedBrandIds ? { brandId: { in: scopedBrandIds } } : {}),
                },
                select: { isAvailable: true },
            });
            const availableCount = productsForAvailable.filter((p) => p.isAvailable).length;
            const categories = await this.prisma.category.findMany({
                orderBy: { createdAt: 'asc' },
                include: { _count: { select: { products: true } } },
            });
            const brand = await this.prisma.brand.findMany({
                where: {
                    products: { some: { categoryId: category.id } },
                },
                orderBy: { createdAt: 'asc' },
                include: {
                    _count: {
                        select: {
                            products: { where: { categoryId: category.id } },
                        },
                    },
                },
            });
            const condition = await this.prisma.condition.findMany({
                where: {
                    products: {
                        some: {
                            categoryId: category.id,
                            ...(scopedBrandIds ? { brandId: { in: scopedBrandIds } } : {}),
                        },
                    },
                },
                orderBy: { createdAt: 'asc' },
                include: {
                    _count: {
                        select: {
                            products: {
                                where: {
                                    categoryId: category.id,
                                    ...(scopedBrandIds
                                        ? { brandId: { in: scopedBrandIds } }
                                        : {}),
                                },
                            },
                        },
                    },
                },
            });
            const model = await this.prisma.productModel.findMany({
                where: {
                    products: {
                        some: {
                            categoryId: category.id,
                            ...(scopedBrandIds ? { brandId: { in: scopedBrandIds } } : {}),
                        },
                    },
                },
                orderBy: { createdAt: 'asc' },
                include: {
                    _count: {
                        select: {
                            products: {
                                where: {
                                    categoryId: category.id,
                                    ...(scopedBrandIds
                                        ? { brandId: { in: scopedBrandIds } }
                                        : {}),
                                },
                            },
                        },
                    },
                },
            });
            const simType = await this.prisma.simType.findMany({
                include: { _count: { select: { productVariants: true } } },
            });
            return {
                category: categories.map(({ _count, ...r }) => ({
                    ...r,
                    count: _count.products,
                })),
                brand: brand.map(({ _count, ...r }) => ({
                    ...r,
                    count: _count.products,
                })),
                condition: condition.map(({ _count, ...r }) => ({
                    ...r,
                    count: _count.products,
                })),
                model: model.map(({ _count, ...r }) => ({
                    ...r,
                    count: _count.products,
                })),
                simType: simType.map(({ _count, ...r }) => ({
                    ...r,
                    count: _count.productVariants,
                })),
                availableCount,
            };
        }
        catch (error) {
            console.log(error);
            throw error;
        }
    }
    async filterProducts(body) {
        const { slug, brands, conditions, models, colors, minPrice, maxPrice, inStock, categoryId, simTypes, isBt, isAll, } = body;
        const where = {};
        if (isBt !== undefined) {
            where.isBt = isBt === true || isBt === 'true';
        }
        if (isAll !== true) {
            if (slug) {
                where.category = { slug };
            }
            else if (categoryId && Number(categoryId) !== 0) {
                where.categoryId = Number(categoryId);
            }
            if (brands?.length) {
                where.brandId = { in: brands.map((id) => Number(id)) };
            }
            if (conditions?.length) {
                where.conditionId = { in: conditions };
            }
            if (models?.length) {
                where.modelId = { in: models.map((id) => Number(id)) };
            }
        }
        const variantWhere = {};
        if (colors?.length && isAll !== true) {
            variantWhere.colorId = { in: colors.map((id) => Number(id)) };
        }
        if (minPrice !== undefined && maxPrice !== undefined && isAll !== true) {
            variantWhere.price = { gte: Number(minPrice), lte: Number(maxPrice) };
        }
        else if (minPrice !== undefined && isAll !== true) {
            variantWhere.price = { gte: Number(minPrice) };
        }
        else if (maxPrice !== undefined && isAll !== true) {
            variantWhere.price = { lte: Number(maxPrice) };
        }
        if (inStock && isAll !== true) {
            variantWhere.isAvailable = true;
        }
        let activeNonNullSimTypes = [];
        if (simTypes?.length && isAll !== true) {
            const hasNullValue = simTypes.some((t) => t === null || t === 'null' || t === '' || t === undefined);
            const nonNullTypes = simTypes
                .filter((t) => t !== null && t !== 'null' && t !== '' && t !== undefined)
                .map(String);
            activeNonNullSimTypes = nonNullTypes;
            if (hasNullValue && nonNullTypes.length === 0) {
                variantWhere.OR = [{ simTypeId: null }, { simTypes: { none: {} } }];
            }
            else if (hasNullValue && nonNullTypes.length > 0) {
                variantWhere.OR = [
                    { simTypeId: { in: nonNullTypes } },
                    { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },
                    { simTypeId: null },
                    { simTypes: { none: {} } },
                ];
            }
            else if (!hasNullValue && nonNullTypes.length > 0) {
                variantWhere.OR = [
                    { simTypeId: { in: nonNullTypes } },
                    { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },
                ];
            }
        }
        if (Object.keys(variantWhere).length > 0) {
            where.variants = { some: variantWhere };
        }
        const products = await this.prisma.product.findMany({
            where,
            include: {
                brand: true,
                model: true,
                condition: true,
                category: true,
                variants: {
                    where: variantWhere,
                    include: {
                        memory: true,
                        simType: true,
                        color: true,
                        simTypes: {
                            where: activeNonNullSimTypes.length > 0
                                ? { simTypeId: { in: activeNonNullSimTypes } }
                                : undefined,
                            include: { simType: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        const filtered = Object.keys(variantWhere).length > 0
            ? products
                .map((p) => ({
                ...p,
                variants: p.variants?.filter((v) => {
                    if (activeNonNullSimTypes.length > 0) {
                        const hasMatchingMany = v.simTypes && v.simTypes.length > 0;
                        const hasMatchingSingle = v.simTypeId && activeNonNullSimTypes.includes(String(v.simTypeId));
                        return hasMatchingMany || hasMatchingSingle;
                    }
                    return true;
                }),
            }))
                .filter((p) => p.variants && p.variants.length > 0)
            : products;
        const withMinPrice = filtered.map((p) => {
            const prices = [];
            for (const v of p.variants || []) {
                if (typeof v.price === 'number')
                    prices.push(v.price);
                for (const st of v.simTypes || []) {
                    if (st?.price !== null && st?.price !== undefined) {
                        const num = Number(st.price);
                        if (Number.isFinite(num))
                            prices.push(num);
                    }
                }
            }
            const minVariantPrice = prices.length > 0 ? Math.min(...prices) : Number.POSITIVE_INFINITY;
            return {
                ...p,
                minPrice: Number.isFinite(minVariantPrice) ? minVariantPrice : null,
            };
        });
        withMinPrice.sort((a, b) => {
            const aModelDate = a?.model?.createdAt
                ? new Date(a.model.createdAt).getTime()
                : 0;
            const bModelDate = b?.model?.createdAt
                ? new Date(b.model.createdAt).getTime()
                : 0;
            if (bModelDate !== aModelDate)
                return bModelDate - aModelDate;
            const aMin = a.minPrice ?? Number.POSITIVE_INFINITY;
            const bMin = b.minPrice ?? Number.POSITIVE_INFINITY;
            if (aMin !== bMin)
                return aMin - bMin;
            const aCreated = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bCreated = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
            return bCreated - aCreated;
        });
        return withMinPrice;
    }
    async isHasProduct(slug) {
        const product = await this.prisma.product.findFirst({ where: { slug } });
        return !!product;
    }
    async cleanAllSimTypeIdProducts() {
        return 'OK';
    }
    async filtrByVarianstSimTypeProducts(simtypeId) {
        const data = await this.prisma.product.findMany({
            where: {
                variants: {
                    some: {
                        simTypeId: simtypeId,
                    },
                },
            },
        });
        return {
            data,
        };
    }
};
exports.FiltrService = FiltrService;
exports.FiltrService = FiltrService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FiltrService);
//# sourceMappingURL=filtr.service.js.map