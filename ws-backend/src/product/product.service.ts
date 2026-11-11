import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CoursePickerDto, CreateProductDto, HelpDto, RepairRequestDto, TradeInDto, UpdateVariantDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService, FileType } from 'src/file/file.service';
import { generateSlug } from 'src/config/helpers';
import { v4 as uuidv4 } from 'uuid';
import { OrderService } from 'src/bot/bot.service';
import { OrderService2 } from 'src/bot/bot2.service';
import { SectionsService } from 'src/sections/sections.service';

@Injectable()
export class ProductService {
  constructor(
    private prisma: PrismaService,
    private fileService: FileService,
    private tgOrder: OrderService,
    private tgOrder2: OrderService2,
    private sections: SectionsService,
  ) { }

  // id подгруппы из формы: '', 'null' → null; число → число; не передано → undefined
  private toId(v: any): number | null | undefined {
    if (v === undefined) return undefined;
    if (v === null || v === '' || v === 'null' || v === 'undefined') return null;
    const n = Number(v);
    return Number.isInteger(n) && n > 0 ? n : null;
  }

  async sendRepairRequest(dto: RepairRequestDto) {
    try {
      await this.tgOrder.sendRepairRequestToTelegram(dto);
    } catch (err: any) {
      console.error('Repair request Telegram error:', err?.message || err);
    }
    return { ok: true };
  }

  async sendTradeInRequest(data: TradeInDto) {
    try {
      await this.tgOrder.sendTradeInRequest(data);
    } catch (err: any) {
      console.error('Trade-in request Telegram error:', err?.message || err);
    }
    return { ok: true };
  }

  async create(createProductDto: CreateProductDto, files?: Express.Multer.File[]) {
    try {
      console.log('🔄 Creating product with multiple simTypes and prices');
      console.log('📦 DTO variants:', createProductDto.variants);

      // Variants ma'lumotlarini olish
      let variantsArray = [];
      if (typeof createProductDto.variants === 'string') {
        variantsArray = JSON.parse(createProductDto.variants);
      } else if (Array.isArray(createProductDto.variants)) {
        variantsArray = createProductDto.variants;
      }

      // Fayllarni variantlarga ajratish
      const variantFilesMap = {};

      if (files && files.length > 0) {
        files.forEach(file => {
          const match = file.fieldname.match(/variant_(\d+)_image_(\d+)/);
          if (match) {
            const variantIndex = parseInt(match[1]);
            const imageIndex = parseInt(match[2]);

            if (!variantFilesMap[variantIndex]) {
              variantFilesMap[variantIndex] = [];
            }
            variantFilesMap[variantIndex][imageIndex] = file;
          }
        });
      }

      // Productni yaratish
      const product = await this.prisma.product.create({
        data: {
          title: createProductDto.title,
          rating: createProductDto.rating,
          isNew: createProductDto.isNew === 'true' || createProductDto.isNew === true,
          isHit: createProductDto.isHit === 'true' || createProductDto.isHit === true,
          isHero: createProductDto.isHero === 'true' || createProductDto.isHero === true,
          isBt: createProductDto.isBt === 'true' || createProductDto.isBt === true,
          article: createProductDto.article,
          description: createProductDto.description,
          slug: variantsArray.length === 1
            ? `${generateSlug(createProductDto.title)}-${Math.random().toString(36).substring(2, 8)}`
            : generateSlug(createProductDto.title),

          brand: { connect: { id: createProductDto.brandId } },
          category: { connect: { id: createProductDto.categoryId } },

          condition: createProductDto.conditionId
            ? { connect: { id: createProductDto.conditionId } }
            : undefined,
          model: createProductDto.modelId
            ? { connect: { id: createProductDto.modelId } }
            : undefined,

          type: createProductDto.type,
          class: createProductDto.class,
          line: createProductDto.line,
          series: createProductDto.series,
          system: createProductDto.system,
          version: createProductDto.version,
          diagonal: createProductDto.diagonal,
          size: createProductDto.size,
          screenType: createProductDto.screenType,
          resolution: createProductDto.resolution,
          refreshRate: createProductDto.refreshRate,
          density: createProductDto.density,
          brightness: createProductDto.brightness,
          glass: createProductDto.glass,
          aod: createProductDto.aod,
          akb: createProductDto.akb,
        },
      });

      // подгруппа: выбранная вручную или по словам автоподбора
      const chosenSub = await this.sections.validSubgroup(createProductDto.categoryId, this.toId(createProductDto.subgroupId));
      if (chosenSub) await this.prisma.product.update({ where: { id: product.id }, data: { subgroupId: chosenSub } });
      else await this.sections.assignNew(product.id);

      // hero bannerda bitta tovar bo'ladi
      if (product.isHero) {
        await this.prisma.product.updateMany({ where: { isHero: true, id: { not: product.id } }, data: { isHero: false } });
      }

      // Variantlarni yaratish (har bir simType uchun alohida price bilan)
      if (variantsArray.length > 0) {
        console.log(`🔄 Creating ${variantsArray.length} variants with simTypes and prices`);

        const variantPromises = variantsArray.map(async (variant, index) => {
          // Har bir variant uchun rasmlarni saqlash
          let variantImages = [];

          // Bu variant uchun fayllar
          const variantFiles = variantFilesMap[index];
          if (variantFiles && variantFiles.length > 0) {
            for (const file of variantFiles) {
              if (file) {
                const imagePath = this.fileService.createFile(FileType.IMAGE, file);
                variantImages.push({
                  id: uuidv4(),
                  path: imagePath,
                  alt: `Variant image`
                });
              }
            }
          }

          // Variantni yaratish
          return this.prisma.$transaction(async (tx) => {
            // 1. Variantni yaratish
            const createdVariant = await tx.productVariant.create({
              data: {
                productId: product.id,
                memoryId: variant.memoryId,
                price: Number(variant.price || 0), // Variantning asosiy narxi
                oldPrice: variant.oldPrice || null,
                discount: variant.discount || null,
                isAvailable: (Number(variant.price || 0) === 0) ? false : (variant.isAvailable !== false),
                colorId: variant.colorId,
                images: variantImages.length > 0 ? variantImages : null,
                diagonal: variant.diagonal,
                size: variant.size,
                description: variant.description,
              },
            });

            // 2. Agar multiple simTypes bo'lsa, har bir simType uchun alohida price bilan qo'shish
            if (variant.simTypes && variant.simTypes.length > 0) {
              const simTypePromises = variant.simTypes.map(simTypeData => {
                return tx.productVariantSimType.create({
                  data: {
                    productVariantId: createdVariant.id,
                    simTypeId: simTypeData.simTypeId,
                    price: simTypeData.price || createdVariant.price, // Agar simType uchun narx berilmagan bo'lsa, variant narxini oladi
                  },
                });
              });

              await Promise.all(simTypePromises);
            }

            return createdVariant;
          });
        });

        await Promise.all(variantPromises);
        console.log('✅ All variants created with simTypes and prices');
      }

      // Yangilangan productni qaytarish
      const productWithVariants = await this.prisma.product.findUnique({
        where: { id: product.id },
        include: {
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        }
      });

      console.log('🎉 Product created successfully with multiple simTypes and prices');
      return productWithVariants;

    } catch (error: any) {
      console.error('❌ Error in create product:', error);
      throw error;
    }
  }

  async findAll(page: number, limit: number) {
    try {
      const data = await this.prisma.product.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: {
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return {
        data,
        count: data.length,
      }
    } catch (error: any) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении продуктов',
        error.status || 500,
      );
    }
  }

  async getProductsByCategoryId(page: number, limit: number, categoryId: number) {
    try {
      const data = await this.prisma.product.findMany({
        where: { categoryId },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        }
      });

      return {
        data,
        count: await this.prisma.product.count({ where: { categoryId } }),
      }
    } catch (error: any) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении продуктов',
        error.status || 500,
      );
    }
  }

  async findOne(id: number) {
    try {
      return this.prisma.product.findUnique({
        where: { id },
        include: {
          brand: true,
          category: true,
          condition: true,
          model: true,
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        }
      });
    } catch (error: any) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении продукта',
        error.status || 500,
      );
    }
  }

  async update(id: number, updateProductDto: UpdateProductDto, files?: Express.Multer.File[]) {
    try {
      console.log('🔄 Updating product:', id);

      // variants JSON string bo'lsa parse qilish
      let variantsArray = [];
      if (typeof updateProductDto.variants === 'string') {
        variantsArray = JSON.parse(updateProductDto.variants);
      } else if (Array.isArray(updateProductDto.variants)) {
        variantsArray = updateProductDto.variants;
      }

      console.log('📦 Variants to update:', variantsArray);

      // Fayllarni variantlarga ajratish
      const variantFilesMap = {};
      if (files && files.length > 0) {
        files.forEach(file => {
          const match = file.fieldname.match(/variant_(\d+)_image_(\d+)/);
          if (match) {
            const variantIndex = parseInt(match[1]);
            const imageIndex = parseInt(match[2]);

            if (!variantFilesMap[variantIndex]) {
              variantFilesMap[variantIndex] = [];
            }
            variantFilesMap[variantIndex][imageIndex] = file;
          }
        });
      }

      // hero bannerda bitta tovar bo'ladi
      if (updateProductDto.isHero === 'true' || updateProductDto.isHero === true) {
        await this.prisma.product.updateMany({ where: { isHero: true, id: { not: id } }, data: { isHero: false } });
      }

      // подгруппа: undefined — не трогаем; '' / null — снять; число — выбрать (только из раздела товара)
      let subgroupId: number | null | undefined = undefined;
      const before = await this.prisma.product.findUnique({ where: { id }, select: { categoryId: true } });
      const catId = updateProductDto.categoryId ?? before?.categoryId;
      if (updateProductDto.subgroupId !== undefined) subgroupId = await this.sections.validSubgroup(catId, this.toId(updateProductDto.subgroupId));
      else if (before && catId !== before.categoryId) subgroupId = null; // раздел сменился — старая подгруппа не подходит

      // Productni yangilash
      const updatedProduct = await this.prisma.product.update({
        where: { id },
        data: {
          subgroupId,
          title: updateProductDto.title,
          description: updateProductDto.description,
          article: updateProductDto.article,
          rating: updateProductDto.rating ? Number(updateProductDto.rating) : undefined,
          isNew: updateProductDto.isNew === 'true' || updateProductDto.isNew === true,
          isHit: updateProductDto.isHit === 'true' || updateProductDto.isHit === true,
          isHero: updateProductDto.isHero === 'true' || updateProductDto.isHero === true,
          isBt: updateProductDto.isBt === 'true' || updateProductDto.isBt === true,
          brandId: updateProductDto.brandId,
          categoryId: updateProductDto.categoryId,
          type: updateProductDto.type,
          class: updateProductDto.class,
          line: updateProductDto.line,
          series: updateProductDto.series,
          system: updateProductDto.system,
          version: updateProductDto.version,
          diagonal: updateProductDto.diagonal,
          size: updateProductDto.size,
          screenType: updateProductDto.screenType,
          resolution: updateProductDto.resolution,
          refreshRate: updateProductDto.refreshRate,
          density: updateProductDto.density,
          brightness: updateProductDto.brightness,
          glass: updateProductDto.glass,
          aod: updateProductDto.aod,
          akb: updateProductDto.akb,
          conditionId: updateProductDto.conditionId,
          modelId: updateProductDto.modelId,
        },
      });

      // Variantlarni yangilash
      if (variantsArray.length > 0) {
        for (let i = 0; i < variantsArray.length; i++) {
          const variantDto = variantsArray[i];

          if (variantDto.id) {
            // Mavjud variantni yangilash
            let variantImages = variantDto.images || [];

            // Yangi fayllarni qo'shish
            const variantFiles = variantFilesMap[i];
            if (variantFiles && variantFiles.length > 0) {
              for (const file of variantFiles) {
                if (file) {
                  const imagePath = this.fileService.createFile(FileType.IMAGE, file);
                  variantImages.push({
                    id: uuidv4(),
                    path: imagePath,
                    alt: `Variant image`
                  });
                }
              }
            }

            // Variantni va simTypes'ni yangilash
            await this.prisma.$transaction(async (tx) => {
              // Variantni yangilash
              await tx.productVariant.update({
                where: { id: variantDto.id },
                data: {
                  memoryId: Number(variantDto.memoryId),
                  price: Number(variantDto.price || 0),
                  oldPrice: variantDto.oldPrice ? Number(variantDto.oldPrice) : null,
                  discount: variantDto.discount ? Number(variantDto.discount) : null,
                  isAvailable: (Number(variantDto.price || 0) === 0) ? false : (variantDto.isAvailable !== false),
                  colorId: variantDto.colorId,
                  images: variantImages.length > 0 ? variantImages : null,
                  diagonal: variantDto.diagonal,
                  size: variantDto.size,
                  description: variantDto.description,
                },
              });

              // SimTypes yangilash (price bilan)
              if (variantDto.simTypes !== undefined) {
                // Avvalgilarni o'chirish
                await tx.productVariantSimType.deleteMany({
                  where: { productVariantId: variantDto.id }
                });

                // Yangilarini qo'shish (price bilan)
                if (variantDto.simTypes.length > 0) {
                  const simTypePromises = variantDto.simTypes.map(simTypeData => {
                    return tx.productVariantSimType.create({
                      data: {
                        productVariantId: variantDto.id,
                        simTypeId: simTypeData.simTypeId,
                        price: simTypeData.price || Number(variantDto.price), // Agar simType uchun narx berilmagan bo'lsa, variant narxini oladi
                      },
                    });
                  });

                  await Promise.all(simTypePromises);
                }
              }
            });
          } else {
            // Yangi variant yaratish
            let variantImages = [];

            // Fayllarni qo'shish
            const variantFiles = variantFilesMap[i];
            if (variantFiles && variantFiles.length > 0) {
              for (const file of variantFiles) {
                if (file) {
                  const imagePath = this.fileService.createFile(FileType.IMAGE, file);
                  variantImages.push({
                    id: uuidv4(),
                    path: imagePath,
                    alt: `Variant image`
                  });
                }
              }
            }

            await this.prisma.$transaction(async (tx) => {
              // Variantni yaratish
              const newVariant = await tx.productVariant.create({
                data: {
                  productId: id,
                  memoryId: Number(variantDto.memoryId),
                  price: Number(variantDto.price || 0),
                  oldPrice: variantDto.oldPrice ? Number(variantDto.oldPrice) : null,
                  discount: variantDto.discount ? Number(variantDto.discount) : null,
                  isAvailable: (Number(variantDto.price || 0) === 0) ? false : (variantDto.isAvailable !== false),
                  colorId: variantDto.colorId,
                  images: variantImages.length > 0 ? variantImages : null,
                  diagonal: variantDto.diagonal,
                  size: variantDto.size,
                },
              });

              // SimTypes qo'shish (price bilan)
              if (variantDto.simTypes && variantDto.simTypes.length > 0) {
                const simTypePromises = variantDto.simTypes.map(simTypeData => {
                  return tx.productVariantSimType.create({
                    data: {
                      productVariantId: newVariant.id,
                      simTypeId: simTypeData.simTypeId,
                      price: simTypeData.price || Number(variantDto.price), // Agar simType uchun narx berilmagan bo'lsa, variant narxini oladi
                    },
                  });
                });

                await Promise.all(simTypePromises);
              }
            });
          }
        }
      }

      // Yangilangan productni qaytarish
      const finalProduct = await this.prisma.product.findUnique({
        where: { id },
        include: {
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        }
      });

      console.log('🎉 Product updated successfully with simType prices');
      return finalProduct;

    } catch (error: any) {
      console.error('❌ Error in update product:', error);
      throw error;
    }
  }

  // product.service.ts
  async remove(id: number) {
    try {
      // 1. Avval bog'liq variantlarni o'chirish
      await this.prisma.productVariant.deleteMany({
        where: { productId: id }
      });

      // 2. Keyin productni o'chirish
      return this.prisma.product.delete({
        where: { id }
      });
    } catch (error: any) {
      throw new Error(`Productni o'chirishda xatolik: ${error.message}`);
    }
  }

  async sendOrderToEmail2(
    userId: string,
    body: {
      products: { count: number; product: any }[];
      totalPrice: number;
      fio: string;
      email: string;
      phone: string;
      address: string;
      deltype: string
    }
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new HttpException("Пользователь не найден", HttpStatus.NOT_FOUND);

    const order = await this.prisma.order.create({
      data: {
        userId,
        products: JSON.stringify(body.products),
        totalSum: body.totalPrice,
      },
    });

    console.log(body.products)

    return order;
  }

  async sendOrderToEmail4(
    body: {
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
        }
      }[];
      totalPrice: number;
      fio: string;
      email: string;
      phone: string;
      address: string;
      deltype: string;
      variantDetails?: any;
    }
  ) {
    console.log('📦 Processing incoming order...');

    // 1. Ma'lumotlar bazasiga saqlash (Order jadvaliga) — buyurtma hech qachon yo'qolmasligi uchun
    let savedOrder: any = null;
    try {
      savedOrder = await this.prisma.order.create({
        data: {
          products: {
            customer: {
              fio: body.fio,
              email: body.email,
              phone: body.phone,
              address: body.address,
              deltype: body.deltype,
            },
            items: body.products,
            variantDetails: body.variantDetails,
          },
          totalSum: Number(body.totalPrice) || 0,
        },
      });
      console.log('✅ Order saved to database:', savedOrder.id);
    } catch (dbError: any) {
      console.error('❌ Failed to save order in DB:', dbError?.message || dbError);
    }

    // 2. Telegram kanal/guruhga xabar yuborish
    let telegramSent = false;
    try {
      await this.tgOrder.sendOrderConfirmation4(
        body.products,
        body.totalPrice,
        body.phone,
        body.address,
        body.fio,
        body.email,
      );
      telegramSent = true;
      console.log('✅ Order sent to Telegram');
    } catch (tgError: any) {
      console.error('⚠️ Telegram sending error:', tgError?.message || tgError);
    }

    // Agar na DB, na Telegram ishlamagan bo'lsa xato qaytaramiz
    if (!savedOrder && !telegramSent) {
      throw new HttpException(
        'Ошибка при отправке заказа. Пожалуйста, попробуйте снова или свяжитесь по телефону.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return {
      success: true,
      orderId: savedOrder?.id,
      message: 'Заказ успешно оформлен',
    };
  }
  async getProductsByCategorySlug(page: number, limit: number, slug: string) {
    try {
      const data = await this.prisma.product.findMany({
        where: { category: { slug: slug } },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        }
      });

      const category = await this.prisma.category.findUnique({
        where: { slug: slug },
      })

      return {
        data,
        category,
        count: await this.prisma.product.count({ where: { category: { slug: slug } } }),
      }
    } catch (error: any) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении продуктов',
        error.status || 500,
      );
    }
  }

  async findBySlug(slug: string) {
    try {
      return this.prisma.product.findUnique({
        where: { slug },
        include: {
          brand: true,
          category: true,
          condition: true,
          model: true,
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        }
      });
    } catch (error: any) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении продукта',
        error.status || 500,
      );
    }
  }

  async sendOrderToEmail3(userId: string, product: { count: number, product: any }, totalPrice: number) {
    // 1. Foydalanuvchini topish
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new HttpException('Пользователь не найден', HttpStatus.NOT_FOUND);

    // 2. Order ma'lumotlarini saqlash
    const order = await this.prisma.order.create({
      data: {
        userId,
        products: JSON.stringify([product]), // bitta productni array ichiga solamiz
        totalSum: totalPrice,
      },
    });

    return order;
  }

  async sendOrderToEmail(product: { count: number, product: any }, totalPrice: number, fio: string, phone: string, email: string, memory: string, color: string) {
    console.log(product)
  }

  async searchProducts(query: string) {
    try {
      const trimmedQuery = query?.trim();
      if (!trimmedQuery) {
        return [];
      }
      // Qidirishni amalga oshirish
      return await this.prisma.product.findMany({
        where: {
          OR: [
            { title: { contains: trimmedQuery, mode: 'insensitive' } },
            { description: { contains: trimmedQuery, mode: 'insensitive' } },
          ],
        },
        include: {
          variants: {
            include: {
              memory: true,
              color: true,
              simTypes: {
                include: {
                  simType: true
                }
              }
            }
          },
        }
      });
    } catch (error: any) {
      console.error("Error searching products:", error);
      throw new Error('Error searching products');
    }
  }

  async removeImage(variantId: string, imageId: string) {
    try {
      // 1. Variantni topish
      const variant = await this.prisma.productVariant.findUnique({
        where: { id: variantId },
      });

      if (!variant) throw new HttpException('Variant not found', HttpStatus.NOT_FOUND);

      // 2. Variantning rasmlarini olish
      const images = (variant.images as { id: string; path: string }[]) || [];

      // 3. Rasmni filter qilish
      const imageToRemove = images.find(img => img.id === imageId);
      if (!imageToRemove) {
        throw new HttpException('Image not found in variant', HttpStatus.NOT_FOUND);
      }

      // 4. Faylni fayl sistemadan o'chirish (agar kerak bo'lsa)
      try {
        if (imageToRemove.path) {
          // Faylni o'chirish logikasi
          // this.fileService.deleteFile(imageToRemove.path);
        }
      } catch (fileError) {
        console.warn('File deletion error:', fileError);
        // Fayl o'chirishda xatolik bo'lsa ham, rasmni bazadan o'chiramiz
      }

      // 5. Rasmlarni yangilash
      const updatedImages = images.filter(img => img.id !== imageId);

      // 6. Variantni yangilash
      const updatedVariant = await this.prisma.productVariant.update({
        where: { id: variantId },
        data: {
          images: updatedImages.length > 0 ? updatedImages : null
        },
      });

      return {
        success: true,
        message: 'Image removed successfully',
        variantId,
        imageId,
        remainingImages: updatedImages.length
      };

    } catch (error: any) {
      console.error('❌ Error removing image:', error);
      throw new HttpException(
        error.message || 'Error removing image',
        HttpStatus.BAD_REQUEST
      );
    }
  }
  async updateVariant(variantId: string, dto: UpdateVariantDto) {
    try {
      console.log("🔄 Updating variant with multiple simTypes and prices:", variantId);
      console.log("📦 DTO:", JSON.stringify(dto, null, 2));

      const variant = await this.prisma.productVariant.findUnique({
        where: { id: variantId }
      });

      if (!variant) {
        throw new HttpException("Variant not found", HttpStatus.NOT_FOUND);
      }

      return await this.prisma.$transaction(async (tx) => {
        // 1. Variantni asosiy ma'lumotlarini yangilash
        const updateData: any = {};

        // Raqamli maydonlarni tekshirish va konvertatsiya qilish
        if (dto.price !== undefined) {
          if (dto.price !== null) {
            updateData.price = Number(dto.price);
            if (isNaN(updateData.price)) {
              throw new HttpException("Invalid price value", HttpStatus.BAD_REQUEST);
            }
          }
        }

        if (dto.oldPrice !== undefined) {
          updateData.oldPrice = dto.oldPrice === null ? null : Number(dto.oldPrice);
          if (dto.oldPrice !== null && isNaN(updateData.oldPrice)) {
            throw new HttpException("Invalid oldPrice value", HttpStatus.BAD_REQUEST);
          }
        }

        if (dto.discount !== undefined) {
          updateData.discount = dto.discount === null ? null : Number(dto.discount);
          if (dto.discount !== null && isNaN(updateData.discount)) {
            throw new HttpException("Invalid discount value", HttpStatus.BAD_REQUEST);
          }
        }

        if (dto.isAvailable !== undefined) {
          updateData.isAvailable = Boolean(dto.isAvailable);
        }

        if (dto.colorId !== undefined) {
          // Color mavjudligini tekshirish
          if (dto.colorId !== null) {
            const colorExists = await tx.color.findUnique({
              where: { id: dto.colorId }
            });
            if (!colorExists) {
              throw new HttpException("Color not found", HttpStatus.NOT_FOUND);
            }
            updateData.colorId = dto.colorId;
          } else {
            updateData.colorId = null;
          }
        }

        if (dto.diagonal !== undefined) updateData.diagonal = dto.diagonal;
        if (dto.size !== undefined) updateData.size = dto.size;
        if (dto.images !== undefined) updateData.images = dto.images;

        // Variantni yangilash
        await tx.productVariant.update({
          where: { id: variantId },
          data: updateData,
        });

        // 2. simTypes ni yangilash (agar berilgan bo'lsa)
        if (dto.simTypes !== undefined) {
          console.log("🔄 Updating simTypes with prices:", dto.simTypes);

          // Avvalgi barcha simType relations'larini o'chirish
          await tx.productVariantSimType.deleteMany({
            where: { productVariantId: variantId }
          });

          // Yangi relations'larni qo'shish (price bilan)
          if (dto.simTypes.length > 0) {
            const simTypePromises = dto.simTypes.map(async (simTypeData) => {
              // Har bir simType uchun narxni tekshirish
              const price = simTypeData.price !== undefined && simTypeData.price !== null
                ? Number(simTypeData.price)
                : updateData.price !== undefined && updateData.price !== null
                  ? Number(updateData.price)
                  : variant.price;

              return tx.productVariantSimType.create({
                data: {
                  productVariantId: variantId,
                  simTypeId: simTypeData.simTypeId,
                  price: price,
                },
              });
            });

            await Promise.all(simTypePromises);
          }
        }

        // 3. To'liq yangilangan variantni qaytarish
        const fullVariant = await tx.productVariant.findUnique({
          where: { id: variantId },
          include: {
            product: {
              include: {
                category: true,
                brand: true
              }
            },
            memory: true,
            color: true,
            simTypes: {
              include: {
                simType: true
              }
            }
          }
        });

        return fullVariant;
      });

    } catch (error: any) {
      console.error('❌ Error updating variant:', error);
      throw new HttpException(
        error.message || 'Error updating variant',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  async sendHelpForm(data: HelpDto) {
    try {
      await this.tgOrder.sendTelegram(data)
    } catch (error: any) {
      console.log(error)
    }
  }

  async removeProductVariant(id: string) {
    try {
      const variant = await this.prisma.productVariant.findUnique({ where: { id } });
      if (!variant) {
        throw new HttpException('Variant not found', HttpStatus.NOT_FOUND);
      }

      return this.prisma.productVariant.delete({ where: { id } });
    } catch (error: any) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении варианта продукта',
        error.status || 500,
      );
    }
  }

  async sendCoursePicker(dto: CoursePickerDto) {
    try {
      await this.tgOrder2.sendCoursePicker(dto)
    } catch (error: any) {
      console.log(error)
    }
  }

  private escapeXml(unsafe: string) {
    if (!unsafe) return '';
    return String(unsafe).replace(/[<>&'"]/g, function (c) {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  }

  async getYandexFeed() {
    const products = await this.prisma.product.findMany({
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            color: true,
            memory: true
          }
        }
      }
    });

    const categories = await this.prisma.category.findMany();

    const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<yml_catalog date="${dateStr}">
  <shop>
    <name>WhaleStore</name>
    <company>WhaleStore</company>
    <url>https://whalestore.ru</url>
    <currencies>
      <currency id="RUB" rate="1"/>
    </currencies>
    <categories>
`;

    for (const cat of categories) {
      xml += `      <category id="${cat.id}">${this.escapeXml(cat.name)}</category>\n`;
    }

    xml += `    </categories>
    <offers>
`;

    for (const p of products) {
      for (const v of p.variants) {
        const titleParts = [p.title];
        if (v.memory) titleParts.push(v.memory.name);
        if (v.color) titleParts.push(v.color.name);

        xml += `      <offer id="${v.id}" available="${v.isAvailable ? 'true' : 'false'}">
        <url>https://whalestore.ru/product/${p.slug}</url>
        <price>${v.price}</price>
${v.oldPrice ? `        <oldprice>${v.oldPrice}</oldprice>\n` : ''}        <currencyId>RUB</currencyId>
        <categoryId>${p.categoryId}</categoryId>
        <name>${this.escapeXml(titleParts.join(' '))}</name>
${p.description ? `        <description><![CDATA[${p.description}]]></description>\n` : ''}${p.brand?.name ? `        <vendor>${this.escapeXml(p.brand.name)}</vendor>\n` : ''}`;

        // Add pictures if available
        if (v.images && Array.isArray(v.images)) {
          for (const img of (v.images as any[])) {
            if (img && typeof img === 'object' && img.path) {
              let imgPath = img.path.trim().replace(/\\\\/g, '/');
              const lowerPath = imgPath.toLowerCase();

              // Avito rasmlarini qo'shmaslik
              if (lowerPath.includes('avito')) {
                continue;
              }

              // Rasm emas, oddiy tekst bo'lsa (masalan "РА" provayderidagi noto'g'ri ssilkalar)
              if (!lowerPath.startsWith('http') && !lowerPath.includes('.')) {
                continue;
              }

              if (!imgPath.startsWith('http')) {
                // Ensure no double slashes
                if (imgPath.startsWith('/')) imgPath = imgPath.substring(1);
                imgPath = `https://api.whalestore.ru/${imgPath}`;
              }
              xml += `        <picture>${this.escapeXml(imgPath)}</picture>\n`;
            }
          }
        }

        xml += `      </offer>\n`;
      }
    }

    xml += `    </offers>
  </shop>
</yml_catalog>`;

    return xml;
  }

  async getCsvFeed() {
    const products = await this.prisma.product.findMany({
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            color: true,
            memory: true
          }
        }
      }
    });

    const header = [
      'ID', 'Title', 'Slug', 'Price', 'OldPrice', 'CurrencyId', 'CategoryId', 'CategoryName',
      'Brand', 'Memory', 'Color', 'Available', 'Description', 'Pictures'
    ];
    let csv = header.join(',') + '\n';

    for (const p of products) {
      for (const v of p.variants) {
        const titleParts = [p.title];
        if (v.memory) titleParts.push(v.memory.name);
        if (v.color) titleParts.push(v.color.name);
        const name = titleParts.join(' ').replace(/"/g, '""');

        let pictures = [];
        if (v.images && Array.isArray(v.images)) {
          for (const img of (v.images as any[])) {
            if (img && typeof img === 'object' && img.path) {
              let imgPath = img.path.trim().replace(/\\\\/g, '/');
              const lowerPath = imgPath.toLowerCase();
              if (lowerPath.includes('avito')) continue;
              if (!lowerPath.startsWith('http') && !lowerPath.includes('.')) continue;
              if (!imgPath.startsWith('http')) {
                if (imgPath.startsWith('/')) imgPath = imgPath.substring(1);
                imgPath = `https://api.whalestore.ru/${imgPath}`;
              }
              pictures.push(imgPath);
            }
          }
        }

        const row = [
          v.id,
          `"${name}"`,
          p.slug,
          v.price,
          v.oldPrice || '',
          'RUB',
          p.categoryId || '',
          `"${p.category?.name || ''}"`,
          `"${p.brand?.name || ''}"`,
          `"${v.memory?.name || ''}"`,
          `"${v.color?.name || ''}"`,
          v.isAvailable ? 'true' : 'false',
          `"${(p.description || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
          `"${pictures.join(';')}"`
        ];
        csv += row.join(',') + '\n';
      }
    }

    return csv;
  }
}

