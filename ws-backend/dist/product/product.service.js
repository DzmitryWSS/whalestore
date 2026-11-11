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
exports.ProductService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const file_service_1 = require("../file/file.service");
const helpers_1 = require("../config/helpers");
const uuid_1 = require("uuid");
const bot_service_1 = require("../bot/bot.service");
const bot2_service_1 = require("../bot/bot2.service");
const sections_service_1 = require("../sections/sections.service");
let ProductService = class ProductService {
    constructor(prisma, fileService, tgOrder, tgOrder2, sections) {
        this.prisma = prisma;
        this.fileService = fileService;
        this.tgOrder = tgOrder;
        this.tgOrder2 = tgOrder2;
        this.sections = sections;
    }
    toId(v) {
        if (v === undefined)
            return undefined;
        if (v === null || v === '' || v === 'null' || v === 'undefined')
            return null;
        const n = Number(v);
        return Number.isInteger(n) && n > 0 ? n : null;
    }
    async sendRepairRequest(dto) {
        try {
            await this.tgOrder.sendRepairRequestToTelegram(dto);
        }
        catch (err) {
            console.error('Repair request Telegram error:', err?.message || err);
        }
        return { ok: true };
    }
    async sendTradeInRequest(data) {
        try {
            await this.tgOrder.sendTradeInRequest(data);
        }
        catch (err) {
            console.error('Trade-in request Telegram error:', err?.message || err);
        }
        return { ok: true };
    }
    async create(createProductDto, files) {
        try {
            console.log('🔄 Creating product with multiple simTypes and prices');
            console.log('📦 DTO variants:', createProductDto.variants);
            let variantsArray = [];
            if (typeof createProductDto.variants === 'string') {
                variantsArray = JSON.parse(createProductDto.variants);
            }
            else if (Array.isArray(createProductDto.variants)) {
                variantsArray = createProductDto.variants;
            }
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
                        ? `${(0, helpers_1.generateSlug)(createProductDto.title)}-${Math.random().toString(36).substring(2, 8)}`
                        : (0, helpers_1.generateSlug)(createProductDto.title),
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
            const chosenSub = await this.sections.validSubgroup(createProductDto.categoryId, this.toId(createProductDto.subgroupId));
            if (chosenSub)
                await this.prisma.product.update({ where: { id: product.id }, data: { subgroupId: chosenSub } });
            else
                await this.sections.assignNew(product.id);
            if (product.isHero) {
                await this.prisma.product.updateMany({ where: { isHero: true, id: { not: product.id } }, data: { isHero: false } });
            }
            if (variantsArray.length > 0) {
                console.log(`🔄 Creating ${variantsArray.length} variants with simTypes and prices`);
                const variantPromises = variantsArray.map(async (variant, index) => {
                    let variantImages = [];
                    const variantFiles = variantFilesMap[index];
                    if (variantFiles && variantFiles.length > 0) {
                        for (const file of variantFiles) {
                            if (file) {
                                const imagePath = this.fileService.createFile(file_service_1.FileType.IMAGE, file);
                                variantImages.push({
                                    id: (0, uuid_1.v4)(),
                                    path: imagePath,
                                    alt: `Variant image`
                                });
                            }
                        }
                    }
                    return this.prisma.$transaction(async (tx) => {
                        const createdVariant = await tx.productVariant.create({
                            data: {
                                productId: product.id,
                                memoryId: variant.memoryId,
                                price: Number(variant.price || 0),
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
                        if (variant.simTypes && variant.simTypes.length > 0) {
                            const simTypePromises = variant.simTypes.map(simTypeData => {
                                return tx.productVariantSimType.create({
                                    data: {
                                        productVariantId: createdVariant.id,
                                        simTypeId: simTypeData.simTypeId,
                                        price: simTypeData.price || createdVariant.price,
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
        }
        catch (error) {
            console.error('❌ Error in create product:', error);
            throw error;
        }
    }
    async findAll(page, limit) {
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
            };
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении продуктов', error.status || 500);
        }
    }
    async getProductsByCategoryId(page, limit, categoryId) {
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
            };
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении продуктов', error.status || 500);
        }
    }
    async findOne(id) {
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
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении продукта', error.status || 500);
        }
    }
    async update(id, updateProductDto, files) {
        try {
            console.log('🔄 Updating product:', id);
            let variantsArray = [];
            if (typeof updateProductDto.variants === 'string') {
                variantsArray = JSON.parse(updateProductDto.variants);
            }
            else if (Array.isArray(updateProductDto.variants)) {
                variantsArray = updateProductDto.variants;
            }
            console.log('📦 Variants to update:', variantsArray);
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
            if (updateProductDto.isHero === 'true' || updateProductDto.isHero === true) {
                await this.prisma.product.updateMany({ where: { isHero: true, id: { not: id } }, data: { isHero: false } });
            }
            let subgroupId = undefined;
            const before = await this.prisma.product.findUnique({ where: { id }, select: { categoryId: true } });
            const catId = updateProductDto.categoryId ?? before?.categoryId;
            if (updateProductDto.subgroupId !== undefined)
                subgroupId = await this.sections.validSubgroup(catId, this.toId(updateProductDto.subgroupId));
            else if (before && catId !== before.categoryId)
                subgroupId = null;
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
            if (variantsArray.length > 0) {
                for (let i = 0; i < variantsArray.length; i++) {
                    const variantDto = variantsArray[i];
                    if (variantDto.id) {
                        let variantImages = variantDto.images || [];
                        const variantFiles = variantFilesMap[i];
                        if (variantFiles && variantFiles.length > 0) {
                            for (const file of variantFiles) {
                                if (file) {
                                    const imagePath = this.fileService.createFile(file_service_1.FileType.IMAGE, file);
                                    variantImages.push({
                                        id: (0, uuid_1.v4)(),
                                        path: imagePath,
                                        alt: `Variant image`
                                    });
                                }
                            }
                        }
                        await this.prisma.$transaction(async (tx) => {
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
                            if (variantDto.simTypes !== undefined) {
                                await tx.productVariantSimType.deleteMany({
                                    where: { productVariantId: variantDto.id }
                                });
                                if (variantDto.simTypes.length > 0) {
                                    const simTypePromises = variantDto.simTypes.map(simTypeData => {
                                        return tx.productVariantSimType.create({
                                            data: {
                                                productVariantId: variantDto.id,
                                                simTypeId: simTypeData.simTypeId,
                                                price: simTypeData.price || Number(variantDto.price),
                                            },
                                        });
                                    });
                                    await Promise.all(simTypePromises);
                                }
                            }
                        });
                    }
                    else {
                        let variantImages = [];
                        const variantFiles = variantFilesMap[i];
                        if (variantFiles && variantFiles.length > 0) {
                            for (const file of variantFiles) {
                                if (file) {
                                    const imagePath = this.fileService.createFile(file_service_1.FileType.IMAGE, file);
                                    variantImages.push({
                                        id: (0, uuid_1.v4)(),
                                        path: imagePath,
                                        alt: `Variant image`
                                    });
                                }
                            }
                        }
                        await this.prisma.$transaction(async (tx) => {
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
                            if (variantDto.simTypes && variantDto.simTypes.length > 0) {
                                const simTypePromises = variantDto.simTypes.map(simTypeData => {
                                    return tx.productVariantSimType.create({
                                        data: {
                                            productVariantId: newVariant.id,
                                            simTypeId: simTypeData.simTypeId,
                                            price: simTypeData.price || Number(variantDto.price),
                                        },
                                    });
                                });
                                await Promise.all(simTypePromises);
                            }
                        });
                    }
                }
            }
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
        }
        catch (error) {
            console.error('❌ Error in update product:', error);
            throw error;
        }
    }
    async remove(id) {
        try {
            await this.prisma.productVariant.deleteMany({
                where: { productId: id }
            });
            return this.prisma.product.delete({
                where: { id }
            });
        }
        catch (error) {
            throw new Error(`Productni o'chirishda xatolik: ${error.message}`);
        }
    }
    async sendOrderToEmail2(userId, body) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.HttpException("Пользователь не найден", common_1.HttpStatus.NOT_FOUND);
        const order = await this.prisma.order.create({
            data: {
                userId,
                products: JSON.stringify(body.products),
                totalSum: body.totalPrice,
            },
        });
        console.log(body.products);
        return order;
    }
    async sendOrderToEmail4(body) {
        console.log('📦 Processing incoming order...');
        let savedOrder = null;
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
        }
        catch (dbError) {
            console.error('❌ Failed to save order in DB:', dbError?.message || dbError);
        }
        let telegramSent = false;
        try {
            await this.tgOrder.sendOrderConfirmation4(body.products, body.totalPrice, body.phone, body.address, body.fio, body.email);
            telegramSent = true;
            console.log('✅ Order sent to Telegram');
        }
        catch (tgError) {
            console.error('⚠️ Telegram sending error:', tgError?.message || tgError);
        }
        if (!savedOrder && !telegramSent) {
            throw new common_1.HttpException('Ошибка при отправке заказа. Пожалуйста, попробуйте снова или свяжитесь по телефону.', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return {
            success: true,
            orderId: savedOrder?.id,
            message: 'Заказ успешно оформлен',
        };
    }
    async getProductsByCategorySlug(page, limit, slug) {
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
            });
            return {
                data,
                category,
                count: await this.prisma.product.count({ where: { category: { slug: slug } } }),
            };
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении продуктов', error.status || 500);
        }
    }
    async findBySlug(slug) {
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
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении продукта', error.status || 500);
        }
    }
    async sendOrderToEmail3(userId, product, totalPrice) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.HttpException('Пользователь не найден', common_1.HttpStatus.NOT_FOUND);
        const order = await this.prisma.order.create({
            data: {
                userId,
                products: JSON.stringify([product]),
                totalSum: totalPrice,
            },
        });
        return order;
    }
    async sendOrderToEmail(product, totalPrice, fio, phone, email, memory, color) {
        console.log(product);
    }
    async searchProducts(query) {
        try {
            const trimmedQuery = query?.trim();
            if (!trimmedQuery) {
                return [];
            }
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
        }
        catch (error) {
            console.error("Error searching products:", error);
            throw new Error('Error searching products');
        }
    }
    async removeImage(variantId, imageId) {
        try {
            const variant = await this.prisma.productVariant.findUnique({
                where: { id: variantId },
            });
            if (!variant)
                throw new common_1.HttpException('Variant not found', common_1.HttpStatus.NOT_FOUND);
            const images = variant.images || [];
            const imageToRemove = images.find(img => img.id === imageId);
            if (!imageToRemove) {
                throw new common_1.HttpException('Image not found in variant', common_1.HttpStatus.NOT_FOUND);
            }
            try {
                if (imageToRemove.path) {
                }
            }
            catch (fileError) {
                console.warn('File deletion error:', fileError);
            }
            const updatedImages = images.filter(img => img.id !== imageId);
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
        }
        catch (error) {
            console.error('❌ Error removing image:', error);
            throw new common_1.HttpException(error.message || 'Error removing image', common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async updateVariant(variantId, dto) {
        try {
            console.log("🔄 Updating variant with multiple simTypes and prices:", variantId);
            console.log("📦 DTO:", JSON.stringify(dto, null, 2));
            const variant = await this.prisma.productVariant.findUnique({
                where: { id: variantId }
            });
            if (!variant) {
                throw new common_1.HttpException("Variant not found", common_1.HttpStatus.NOT_FOUND);
            }
            return await this.prisma.$transaction(async (tx) => {
                const updateData = {};
                if (dto.price !== undefined) {
                    if (dto.price !== null) {
                        updateData.price = Number(dto.price);
                        if (isNaN(updateData.price)) {
                            throw new common_1.HttpException("Invalid price value", common_1.HttpStatus.BAD_REQUEST);
                        }
                    }
                }
                if (dto.oldPrice !== undefined) {
                    updateData.oldPrice = dto.oldPrice === null ? null : Number(dto.oldPrice);
                    if (dto.oldPrice !== null && isNaN(updateData.oldPrice)) {
                        throw new common_1.HttpException("Invalid oldPrice value", common_1.HttpStatus.BAD_REQUEST);
                    }
                }
                if (dto.discount !== undefined) {
                    updateData.discount = dto.discount === null ? null : Number(dto.discount);
                    if (dto.discount !== null && isNaN(updateData.discount)) {
                        throw new common_1.HttpException("Invalid discount value", common_1.HttpStatus.BAD_REQUEST);
                    }
                }
                if (dto.isAvailable !== undefined) {
                    updateData.isAvailable = Boolean(dto.isAvailable);
                }
                if (dto.colorId !== undefined) {
                    if (dto.colorId !== null) {
                        const colorExists = await tx.color.findUnique({
                            where: { id: dto.colorId }
                        });
                        if (!colorExists) {
                            throw new common_1.HttpException("Color not found", common_1.HttpStatus.NOT_FOUND);
                        }
                        updateData.colorId = dto.colorId;
                    }
                    else {
                        updateData.colorId = null;
                    }
                }
                if (dto.diagonal !== undefined)
                    updateData.diagonal = dto.diagonal;
                if (dto.size !== undefined)
                    updateData.size = dto.size;
                if (dto.images !== undefined)
                    updateData.images = dto.images;
                await tx.productVariant.update({
                    where: { id: variantId },
                    data: updateData,
                });
                if (dto.simTypes !== undefined) {
                    console.log("🔄 Updating simTypes with prices:", dto.simTypes);
                    await tx.productVariantSimType.deleteMany({
                        where: { productVariantId: variantId }
                    });
                    if (dto.simTypes.length > 0) {
                        const simTypePromises = dto.simTypes.map(async (simTypeData) => {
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
        }
        catch (error) {
            console.error('❌ Error updating variant:', error);
            throw new common_1.HttpException(error.message || 'Error updating variant', common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async sendHelpForm(data) {
        try {
            await this.tgOrder.sendTelegram(data);
        }
        catch (error) {
            console.log(error);
        }
    }
    async removeProductVariant(id) {
        try {
            const variant = await this.prisma.productVariant.findUnique({ where: { id } });
            if (!variant) {
                throw new common_1.HttpException('Variant not found', common_1.HttpStatus.NOT_FOUND);
            }
            return this.prisma.productVariant.delete({ where: { id } });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении варианта продукта', error.status || 500);
        }
    }
    async sendCoursePicker(dto) {
        try {
            await this.tgOrder2.sendCoursePicker(dto);
        }
        catch (error) {
            console.log(error);
        }
    }
    escapeXml(unsafe) {
        if (!unsafe)
            return '';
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
                if (v.memory)
                    titleParts.push(v.memory.name);
                if (v.color)
                    titleParts.push(v.color.name);
                xml += `      <offer id="${v.id}" available="${v.isAvailable ? 'true' : 'false'}">
        <url>https://whalestore.ru/product/${p.slug}</url>
        <price>${v.price}</price>
${v.oldPrice ? `        <oldprice>${v.oldPrice}</oldprice>\n` : ''}        <currencyId>RUB</currencyId>
        <categoryId>${p.categoryId}</categoryId>
        <name>${this.escapeXml(titleParts.join(' '))}</name>
${p.description ? `        <description><![CDATA[${p.description}]]></description>\n` : ''}${p.brand?.name ? `        <vendor>${this.escapeXml(p.brand.name)}</vendor>\n` : ''}`;
                if (v.images && Array.isArray(v.images)) {
                    for (const img of v.images) {
                        if (img && typeof img === 'object' && img.path) {
                            let imgPath = img.path.trim().replace(/\\\\/g, '/');
                            const lowerPath = imgPath.toLowerCase();
                            if (lowerPath.includes('avito')) {
                                continue;
                            }
                            if (!lowerPath.startsWith('http') && !lowerPath.includes('.')) {
                                continue;
                            }
                            if (!imgPath.startsWith('http')) {
                                if (imgPath.startsWith('/'))
                                    imgPath = imgPath.substring(1);
                                imgPath = `https://api2.whalestore.ru/${imgPath}`;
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
                if (v.memory)
                    titleParts.push(v.memory.name);
                if (v.color)
                    titleParts.push(v.color.name);
                const name = titleParts.join(' ').replace(/"/g, '""');
                let pictures = [];
                if (v.images && Array.isArray(v.images)) {
                    for (const img of v.images) {
                        if (img && typeof img === 'object' && img.path) {
                            let imgPath = img.path.trim().replace(/\\\\/g, '/');
                            const lowerPath = imgPath.toLowerCase();
                            if (lowerPath.includes('avito'))
                                continue;
                            if (!lowerPath.startsWith('http') && !lowerPath.includes('.'))
                                continue;
                            if (!imgPath.startsWith('http')) {
                                if (imgPath.startsWith('/'))
                                    imgPath = imgPath.substring(1);
                                imgPath = `https://api2.whalestore.ru/${imgPath}`;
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
};
exports.ProductService = ProductService;
exports.ProductService = ProductService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        file_service_1.FileService,
        bot_service_1.OrderService,
        bot2_service_1.OrderService2,
        sections_service_1.SectionsService])
], ProductService);
//# sourceMappingURL=product.service.js.map