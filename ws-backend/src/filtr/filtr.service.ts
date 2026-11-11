import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class FiltrService {
   constructor(private prisma: PrismaService) { }

   async getBrandsAndModelsByCategory(categoryId: number) {
      const brands = await this.prisma.brand.findMany({
         where: {
            // Faqat shu kategoriyaga tegishli product bor brandlar
            products: {
               some: {
                  categoryId: categoryId,
                  modelId: { not: null }, // faqat model biriktirilgan productlar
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
                  model: true, // ProductModel jadvalidan ma'lumot olish
               },
            },
         },
      });

      const result = brands.map((brand) => ({
         brand: brand.name,
         id: brand.id,
         models: Array.from(
            new Map(
               brand.products
                  .filter((p) => p.model)
                  .map((p) => [p.model.id, { id: p.model.id, name: p.model.name }]), // id + name
            ).values(),
         ),
      }));

      // Faqat model mavjud bo‘lgan brendlarni qaytarish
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
            // where: { discount: { gt: 0 } },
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

   // async getFilterData(slug: string) {
   //    try {
   //       const category = await this.prisma.category.findUnique({
   //          where: { slug },
   //          select: {
   //             id: true,
   //             name: true,
   //             _count: {
   //                select: { products: true }
   //             }
   //          }
   //       })

   //       console.log(slug)

   //       // 2. Shu categoryga tegishli barcha productlarni topamiz
   //       const products = await this.prisma.product.findMany({
   //          where: { categoryId: category.id },
   //          select: {
   //             id: true,
   //             isAvailable: true
   //          }
   //       })

   //       const availableCount = products.filter((p) => p.isAvailable)?.length

   //       const categories = await this.prisma.category.findMany({
   //          orderBy: { createdAt: 'asc' },
   //          include: {
   //             _count: { select: { products: true } }
   //          }
   //       })

   //       const brand = await this.prisma.brand.findMany({
   //          where: {
   //             products: {
   //                some: { categoryId: category.id } // Product ichida categoryId bo'lishi kerak
   //             }
   //          },
   //          orderBy: { createdAt: 'asc' },
   //          include: {
   //             _count: { select: { products: true } }
   //          }
   //       })

   //       const condition = await this.prisma.condition.findMany({
   //          orderBy: { createdAt: 'asc' },
   //          include: {
   //             _count: { select: { products: true } }
   //          }
   //       })

   //       const model = await this.prisma.productModel.findMany({
   //          where: {
   //             products: {
   //                some: { categoryId: category.id } // Product ichida categoryId bo'lishi kerak
   //             }
   //          },
   //          orderBy: { createdAt: 'asc' },
   //          include: {
   //             _count: { select: { products: true } }
   //          }
   //       })

   //       const simType = await this.prisma.simType.findMany({
   //          include: {
   //             _count: { select: { productVariants: true } } // products emas, productVariants
   //          }
   //       });

   //       // ✅ _count ni olib tashlab, count ni qo‘shamiz
   //       const formatted = {
   //          category: categories.map(({ _count, ...rest }) => ({
   //             ...rest,
   //             count: _count.products
   //          })),
   //          brand: brand.map(({ _count, ...rest }) => ({
   //             ...rest,
   //             count: _count.products
   //          })),
   //          condition: condition.map(({ _count, ...rest }) => ({
   //             ...rest,
   //             count: _count.products
   //          })),
   //          model: model.map(({ _count, ...rest }) => ({
   //             ...rest,
   //             count: _count.products
   //          })),
   //          simType: simType.map(({ _count, ...rest }) => ({
   //             ...rest,
   //             count: _count.productVariants  // bu yerga productVariants bo‘yicha count qo‘shdik
   //          })),
   //          availableCount
   //       }

   //       return formatted
   //    } catch (error) {
   //       console.log(error)
   //    }
   // }

   async getFilterData(slug: string, modelId?: number, brandId?: number) {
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

         // ✅ Scope brand ids:
         // brandId bo'lsa -> shu
         // bo'lmasa modelId bo'lsa -> model orqali topamiz
         let scopedBrandIds: number[] | undefined = undefined;

         if (brandId && Number.isFinite(brandId)) {
            scopedBrandIds = [brandId];
         } else if (modelId && Number.isFinite(modelId)) {
            const rows = await this.prisma.product.findMany({
               where: { categoryId: category.id, modelId },
               select: { brandId: true },
               distinct: ['brandId'],
            });

            const ids = rows
               .map((r) => r.brandId)
               .filter((v) => Number.isFinite(v));
            if (ids.length) scopedBrandIds = ids;
         }

         // ✅ availableCount: category + (scope bo'lsa) brand bo'yicha
         const productsForAvailable = await this.prisma.product.findMany({
            where: {
               categoryId: category.id,
               ...(scopedBrandIds ? { brandId: { in: scopedBrandIds } } : {}),
            },
            select: { isAvailable: true },
         });
         const availableCount = productsForAvailable.filter(
            (p) => p.isAvailable,
         ).length;

         // ✅ categories (umumiy)
         const categories = await this.prisma.category.findMany({
            orderBy: { createdAt: 'asc' },
            include: { _count: { select: { products: true } } },
         });

         // ✅ brand: faqat category bo'yicha (o'zgarmaydi)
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

         // ✅ condition: category + (scope bo'lsa) brand bo'yicha torayadi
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

         // ✅ model: category + (scope bo'lsa) brand bo'yicha chiqariladi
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

         // ✅ simType (umumiy)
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
      } catch (error) {
         console.log(error);
         throw error;
      }
   }

   // async filterProducts(body: any) {
   //    const {
   //       slug,
   //       brands,
   //       conditions,
   //       models,
   //       colors,
   //       minPrice,
   //       maxPrice,
   //       inStock,
   //       categoryId,
   //       simTypes
   //    } = body;

   //    // Asosiy WHERE shartlari
   //    const where: any = {};

   //    // 1. Slug yoki categoryId
   //    if (slug) {
   //       where.category = { slug };
   //    } else if (categoryId && categoryId !== 0) {
   //       where.categoryId = Number(categoryId);
   //    }

   //    // 2. Asosiy filterlar
   //    if (brands?.length) {
   //       where.brandId = { in: brands.map((id: any) => Number(id)) };
   //    }

   //    if (conditions?.length) {
   //       where.conditionId = { in: conditions };
   //    }

   //    if (models?.length) {
   //       where.modelId = { in: models.map((id: any) => Number(id)) };
   //    }

   //    // 3. Variantlar uchun WHERE shartlari
   //    const variantWhere: any = {};

   //    // 3.1. Colors filter
   //    if (colors?.length) {
   //       variantWhere.colorId = { in: colors.map((id: any) => Number(id)) };
   //    }

   //    // 3.2. Narx filterlari
   //    if (minPrice !== undefined && maxPrice !== undefined) {
   //       variantWhere.price = {
   //          gte: Number(minPrice),
   //          lte: Number(maxPrice)
   //       };
   //    } else if (minPrice !== undefined) {
   //       variantWhere.price = { gte: Number(minPrice) };
   //    } else if (maxPrice !== undefined) {
   //       variantWhere.price = { lte: Number(maxPrice) };
   //    }

   //    // 3.3. Stock holati
   //    if (inStock) {
   //       variantWhere.isAvailable = true;
   //    }

   //    // 3.4. SIM Types filter - ✅ MUHIM QISM
   //    // 3.4. SIM Types filter - ✅ TO'G'RI (single + many-to-many)
   //    if (simTypes?.length) {
   //       const hasNullValue = simTypes.some((t: any) =>
   //          t === null || t === "null" || t === "" || t === undefined
   //       );

   //       const nonNullTypes = simTypes
   //          .filter((t: any) => t !== null && t !== "null" && t !== "" && t !== undefined)
   //          .map(String); // ✅ simTypeId string bo'lgani uchun

   //       // ✅ 1) Faqat null so'ralgan bo'lsa:
   //       // - single simTypeId null
   //       // - va many-to-many umuman yo'q (simTypes none)
   //       if (hasNullValue && nonNullTypes.length === 0) {
   //          variantWhere.OR = [
   //             { simTypeId: null },
   //             { simTypes: { none: {} } },
   //          ];
   //       }

   //       // ✅ 2) Null + nonNull aralash bo'lsa:
   //       // - yoki single simTypeId IN
   //       // - yoki many-to-many simTypes.some IN
   //       // - yoki null (single null yoki many-to-many yo'q)
   //       else if (hasNullValue && nonNullTypes.length > 0) {
   //          variantWhere.OR = [
   //             { simTypeId: { in: nonNullTypes } },
   //             { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },

   //             { simTypeId: null },
   //             { simTypes: { none: {} } },
   //          ];
   //       }

   //       // ✅ 3) Faqat nonNull bo'lsa:
   //       else if (!hasNullValue && nonNullTypes.length > 0) {
   //          variantWhere.OR = [
   //             { simTypeId: { in: nonNullTypes } },
   //             { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },
   //          ];
   //       }
   //    }

   //    // 4. Agar variant filterlari bo'lsa, product'ga variant shartini qo'shish
   //    if (Object.keys(variantWhere).length > 0) {
   //       where.variants = {
   //          some: variantWhere
   //       };
   //    }

   //    console.log('WHERE clause:', JSON.stringify(where, null, 2));
   //    console.log('Variant WHERE:', JSON.stringify(variantWhere, null, 2));

   //    // 5. Productlarni olish
   //    try {
   //       const products = await this.prisma.product.findMany({
   //          where,
   //          include: {
   //             brand: true,
   //             model: true,
   //             condition: true,
   //             category: true,
   //             variants: {
   //                include: {
   //                   memory: true,
   //                   simType: true,
   //                   color: true,
   //                   // ✅ SIM Types bilan relation
   //                   simTypes: {
   //                      include: {
   //                         simType: true
   //                      }
   //                   }
   //                },
   //                // Variant filterlarini include uchun ham qo'llash
   //                where: variantWhere
   //             }
   //          },
   //          orderBy: {
   //             createdAt: 'desc'
   //          }
   //       });

   //       // 6. Agar variant filter qo'llangan bo'lsa, faqat shu variantlari bo'lgan productlarni qaytarish
   //       if (Object.keys(variantWhere).length > 0) {
   //          return products.filter(product =>
   //             product.variants && product.variants.length > 0
   //          );
   //       }

   //       return products;
   //    } catch (error) {
   //       console.error('Filter error:', error);
   //       throw error;
   //    }
   // }

   // async filterProducts(body: any) {
   //    const {
   //       slug,
   //       brands,
   //       conditions,
   //       models,
   //       colors,
   //       minPrice,
   //       maxPrice,
   //       inStock,
   //       categoryId,
   //       simTypes,
   //       isBt,      // ✅ qo'shildi
   //       isAll,     // ✅ qo'shildi
   //    } = body;

   //    // =========================
   //    // 1) Agar isAll true bo'lsa - barcha mahsulotlarni qaytar
   //    // =========================
   //    if (isAll === true) {
   //       const allProducts = await this.prisma.product.findMany({
   //          include: {
   //             brand: true,
   //             model: true,
   //             condition: true,
   //             category: true,
   //             variants: {
   //                include: {
   //                   memory: true,
   //                   simType: true,
   //                   color: true,
   //                   simTypes: { include: { simType: true } },
   //                },
   //             },
   //          },
   //          orderBy: { createdAt: "desc" },
   //       });

   //       // Min price hisoblash
   //       const withMinPrice = allProducts.map((p) => {
   //          const prices: number[] = [];
   //          for (const v of p.variants || []) {
   //             if (typeof v.price === "number") prices.push(v.price);
   //             for (const st of v.simTypes || []) {
   //                if (st?.price !== null && st?.price !== undefined) {
   //                   const num = Number(st.price);
   //                   if (Number.isFinite(num)) prices.push(num);
   //                }
   //             }
   //          }
   //          const minVariantPrice = prices.length > 0 ? Math.min(...prices) : Number.POSITIVE_INFINITY;
   //          return {
   //             ...p,
   //             minPrice: Number.isFinite(minVariantPrice) ? minVariantPrice : null,
   //          };
   //       });

   //       // Sort
   //       withMinPrice.sort((a: any, b: any) => {
   //          const aModelDate = a?.model?.createdAt ? new Date(a.model.createdAt).getTime() : 0;
   //          const bModelDate = b?.model?.createdAt ? new Date(b.model.createdAt).getTime() : 0;
   //          if (bModelDate !== aModelDate) return bModelDate - aModelDate;
   //          const aMin = a.minPrice ?? Number.POSITIVE_INFINITY;
   //          const bMin = b.minPrice ?? Number.POSITIVE_INFINITY;
   //          if (aMin !== bMin) return aMin - bMin;
   //          const aCreated = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
   //          const bCreated = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
   //          return bCreated - aCreated;
   //       });

   //       return withMinPrice;
   //    }

   //    // =========================
   //    // 2) Normal filtering (isAll false yoki undefined bo'lsa)
   //    // =========================
   //    const where: any = {};

   //    if (slug) {
   //       where.category = { slug };
   //    } else if (categoryId && Number(categoryId) !== 0) {
   //       where.categoryId = Number(categoryId);
   //    }

   //    if (brands?.length) {
   //       where.brandId = { in: brands.map((id: any) => Number(id)) };
   //    }

   //    if (conditions?.length) {
   //       where.conditionId = { in: conditions };
   //    }

   //    if (models?.length) {
   //       where.modelId = { in: models.map((id: any) => Number(id)) };
   //    }

   //    // ✅ isBt filter (default false)
   //    if (isBt !== undefined) {
   //       where.isBt = isBt === true || isBt === "true";
   //    }

   //    // =========================
   //    // 2) Variant WHERE
   //    // =========================
   //    const variantWhere: any = {};

   //    // colors
   //    if (colors?.length) {
   //       variantWhere.colorId = { in: colors.map((id: any) => Number(id)) };
   //    }

   //    // price
   //    if (minPrice !== undefined && maxPrice !== undefined) {
   //       variantWhere.price = { gte: Number(minPrice), lte: Number(maxPrice) };
   //    } else if (minPrice !== undefined) {
   //       variantWhere.price = { gte: Number(minPrice) };
   //    } else if (maxPrice !== undefined) {
   //       variantWhere.price = { lte: Number(maxPrice) };
   //    }

   //    // inStock
   //    if (inStock) {
   //       variantWhere.isAvailable = true;
   //    }

   //    // =========================
   //    // 3) SIM Types filter (single + many-to-many)
   //    // =========================
   //    if (simTypes?.length) {
   //       const hasNullValue = simTypes.some(
   //          (t: any) => t === null || t === "null" || t === "" || t === undefined
   //       );

   //       const nonNullTypes = simTypes
   //          .filter((t: any) => t !== null && t !== "null" && t !== "" && t !== undefined)
   //          .map(String); // simTypeId string

   //       // only null:
   //       if (hasNullValue && nonNullTypes.length === 0) {
   //          variantWhere.OR = [
   //             { simTypeId: null },
   //             { simTypes: { none: {} } }, // many-to-many yo'q
   //          ];
   //       }
   //       // null + ids:
   //       else if (hasNullValue && nonNullTypes.length > 0) {
   //          variantWhere.OR = [
   //             { simTypeId: { in: nonNullTypes } },
   //             { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },

   //             { simTypeId: null },
   //             { simTypes: { none: {} } },
   //          ];
   //       }
   //       // only ids:
   //       else if (!hasNullValue && nonNullTypes.length > 0) {
   //          variantWhere.OR = [
   //             { simTypeId: { in: nonNullTypes } },
   //             { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },
   //          ];
   //       }
   //    }

   //    // productga variant sharti
   //    if (Object.keys(variantWhere).length > 0) {
   //       where.variants = { some: variantWhere };
   //    }

   //    console.log("WHERE clause:", JSON.stringify(where, null, 2));
   //    console.log("Variant WHERE:", JSON.stringify(variantWhere, null, 2));

   //    // =========================
   //    // 4) Query
   //    // =========================
   //    try {
   //       const products = await this.prisma.product.findMany({
   //          where,
   //          include: {
   //             brand: true,
   //             model: true,
   //             condition: true,
   //             category: true,
   //             variants: {
   //                where: variantWhere,
   //                include: {
   //                   memory: true,
   //                   simType: true,
   //                   color: true,
   //                   simTypes: { include: { simType: true } }, // many-to-many
   //                },
   //             },
   //          },
   //          orderBy: { createdAt: "desc" }, // bu faqat fallback bo'ladi
   //       });

   //       // agar variantWhere bor bo'lsa: bo'sh variantli productlarni olib tashla
   //       const filtered = Object.keys(variantWhere).length > 0
   //          ? products.filter((p) => p.variants && p.variants.length > 0)
   //          : products;

   //       // =========================
   //       // 5) Min price hisoblash (variant.price + simTypes.price)
   //       // =========================
   //       const withMinPrice = filtered.map((p) => {
   //          const prices: number[] = [];

   //          for (const v of p.variants || []) {
   //             if (typeof v.price === "number") prices.push(v.price);

   //             // many-to-many simTypes ichidan custom price bo'lsa hisobga olamiz
   //             for (const st of v.simTypes || []) {
   //                if (st?.price !== null && st?.price !== undefined) {
   //                   const num = Number(st.price);
   //                   if (Number.isFinite(num)) prices.push(num);
   //                }
   //             }
   //          }

   //          const minVariantPrice =
   //             prices.length > 0 ? Math.min(...prices) : Number.POSITIVE_INFINITY;

   //          return {
   //             ...p,
   //             minPrice: Number.isFinite(minVariantPrice) ? minVariantPrice : null,
   //          };
   //       });

   //       // =========================
   //       // 6) SORT: model (newest) -> minPrice (asc) -> createdAt (desc)
   //       // =========================
   //       withMinPrice.sort((a: any, b: any) => {
   //          const aModelDate = a?.model?.createdAt ? new Date(a.model.createdAt).getTime() : 0;
   //          const bModelDate = b?.model?.createdAt ? new Date(b.model.createdAt).getTime() : 0;

   //          // 1) model bo'yicha (eng yangi yuqorida)
   //          if (bModelDate !== aModelDate) return bModelDate - aModelDate;

   //          // 2) minPrice bo'yicha (eng arzon birinchi)
   //          const aMin = a.minPrice ?? Number.POSITIVE_INFINITY;
   //          const bMin = b.minPrice ?? Number.POSITIVE_INFINITY;
   //          if (aMin !== bMin) return aMin - bMin;

   //          // 3) fallback
   //          const aCreated = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
   //          const bCreated = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
   //          return bCreated - aCreated;
   //       });

   //       return withMinPrice;
   //    } catch (error) {
   //       console.error("Filter error:", error);
   //       throw error;
   //    }
   // }

   async filterProducts(body: any) {
      const {
         slug,
         brands,
         conditions,
         models,
         colors,
         minPrice,
         maxPrice,
         inStock,
         categoryId,
         simTypes,
         isBt,
         isAll,
      } = body;

      const where: any = {};

      // =========================
      // 1) isBt filter - DOIM qo'llaniladi (isAll true bo'lganda ham)
      // =========================
      if (isBt !== undefined) {
         where.isBt = isBt === true || isBt === 'true';
      }

      // =========================
      // 2) Agar isAll true bo'lsa - faqat isBt filter qo'llaniladi
      // =========================
      if (isAll !== true) {
         // isAll false bo'lsa, qolgan filtrlarni qo'llaymiz
         if (slug) {
            where.category = { slug };
         } else if (categoryId && Number(categoryId) !== 0) {
            where.categoryId = Number(categoryId);
         }

         if (brands?.length) {
            where.brandId = { in: brands.map((id: any) => Number(id)) };
         }

         if (conditions?.length) {
            where.conditionId = { in: conditions };
         }

         if (models?.length) {
            where.modelId = { in: models.map((id: any) => Number(id)) };
         }
      }

      // =========================
      // 3) Variant WHERE (isAll true bo'lganda ham variant filter ishlaydi)
      // =========================
      const variantWhere: any = {};

      if (colors?.length && isAll !== true) {
         variantWhere.colorId = { in: colors.map((id: any) => Number(id)) };
      }

      if (minPrice !== undefined && maxPrice !== undefined && isAll !== true) {
         variantWhere.price = { gte: Number(minPrice), lte: Number(maxPrice) };
      } else if (minPrice !== undefined && isAll !== true) {
         variantWhere.price = { gte: Number(minPrice) };
      } else if (maxPrice !== undefined && isAll !== true) {
         variantWhere.price = { lte: Number(maxPrice) };
      }

      if (inStock && isAll !== true) {
         variantWhere.isAvailable = true;
      }

      let activeNonNullSimTypes: string[] = [];

      // SIM Types filter
      if (simTypes?.length && isAll !== true) {
         const hasNullValue = simTypes.some(
            (t: any) => t === null || t === 'null' || t === '' || t === undefined,
         );
         const nonNullTypes = simTypes
            .filter(
               (t: any) => t !== null && t !== 'null' && t !== '' && t !== undefined,
            )
            .map(String);
         activeNonNullSimTypes = nonNullTypes;

         if (hasNullValue && nonNullTypes.length === 0) {
            variantWhere.OR = [{ simTypeId: null }, { simTypes: { none: {} } }];
         } else if (hasNullValue && nonNullTypes.length > 0) {
            variantWhere.OR = [
               { simTypeId: { in: nonNullTypes } },
               { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },
               { simTypeId: null },
               { simTypes: { none: {} } },
            ];
         } else if (!hasNullValue && nonNullTypes.length > 0) {
            variantWhere.OR = [
               { simTypeId: { in: nonNullTypes } },
               { simTypes: { some: { simTypeId: { in: nonNullTypes } } } },
            ];
         }
      }

      if (Object.keys(variantWhere).length > 0) {
         where.variants = { some: variantWhere };
      }

      // =========================
      // 4) Query
      // =========================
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

      // Bo'sh variantlarni olib tashlash
      const filtered =
         Object.keys(variantWhere).length > 0
            ? products
                 .map((p) => ({
                    ...p,
                    variants: p.variants?.filter((v) => {
                       if (activeNonNullSimTypes.length > 0) {
                          const hasMatchingMany = v.simTypes && v.simTypes.length > 0;
                          const hasMatchingSingle =
                             v.simTypeId && activeNonNullSimTypes.includes(String(v.simTypeId));
                          return hasMatchingMany || hasMatchingSingle;
                       }
                       return true;
                    }),
                 }))
                 .filter((p) => p.variants && p.variants.length > 0)
            : products;

      // Min price hisoblash
      const withMinPrice = filtered.map((p) => {
         const prices: number[] = [];
         for (const v of p.variants || []) {
            if (typeof v.price === 'number') prices.push(v.price);
            for (const st of v.simTypes || []) {
               if (st?.price !== null && st?.price !== undefined) {
                  const num = Number(st.price);
                  if (Number.isFinite(num)) prices.push(num);
               }
            }
         }
         const minVariantPrice =
            prices.length > 0 ? Math.min(...prices) : Number.POSITIVE_INFINITY;
         return {
            ...p,
            minPrice: Number.isFinite(minVariantPrice) ? minVariantPrice : null,
         };
      });

      // Sort: Б/У (флаг isBt или состояние «Б/у») всегда в конце каталога, внутри групп — прежний порядок
      const isUsed = (p: any) => p?.isBt === true || String(p?.condition?.name || '').trim().toLowerCase() === 'б/у';
      withMinPrice.sort((a: any, b: any) => {
         const au = isUsed(a) ? 1 : 0, bu = isUsed(b) ? 1 : 0;
         if (au !== bu) return au - bu;
         const aModelDate = a?.model?.createdAt
            ? new Date(a.model.createdAt).getTime()
            : 0;
         const bModelDate = b?.model?.createdAt
            ? new Date(b.model.createdAt).getTime()
            : 0;
         if (bModelDate !== aModelDate) return bModelDate - aModelDate;
         const aMin = a.minPrice ?? Number.POSITIVE_INFINITY;
         const bMin = b.minPrice ?? Number.POSITIVE_INFINITY;
         if (aMin !== bMin) return aMin - bMin;
         const aCreated = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
         const bCreated = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
         return bCreated - aCreated;
      });

      return withMinPrice;
   }

   async isHasProduct(slug: string): Promise<boolean> {
      const product = await this.prisma.product.findFirst({ where: { slug } });
      return !!product;
   }

   async cleanAllSimTypeIdProducts() {
      // await this.prisma.product.updateMany({
      //    where: { simTypeId: { not: null } },
      //    data: { simTypeId: null }
      // })
      return 'OK';
   }

   async filtrByVarianstSimTypeProducts(simtypeId: string) {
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
}
