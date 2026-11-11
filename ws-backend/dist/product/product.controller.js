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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
const common_1 = require("@nestjs/common");
const product_service_1 = require("./product.service");
const create_product_dto_1 = require("./dto/create-product.dto");
const update_product_dto_1 = require("./dto/update-product.dto");
const platform_express_1 = require("@nestjs/platform-express");
const bot_service_1 = require("../bot/bot.service");
const staff_guard_1 = require("../staff/staff.guard");
const staff_decorators_1 = require("../staff/staff.decorators");
const rate_limit_1 = require("../common/rate-limit");
const upload_limits_1 = require("../file/upload-limits");
let ProductController = class ProductController {
    constructor(productService, tgOrder) {
        this.productService = productService;
        this.tgOrder = tgOrder;
    }
    async create(createProductDto, files) {
        console.log('📦 Creating product');
        console.log('📁 Files received:', files?.length || 0);
        return this.productService.create(createProductDto, files);
    }
    async sendHelp(dto) {
        await this.productService.sendHelpForm(dto);
        return { message: 'Заявка успешно отправлена' };
    }
    async sendTradeInRequest(data) {
        return this.productService.sendTradeInRequest(data);
    }
    async sendCoursePicker(req) {
        const body = req.body;
        const dto = {
            name: body.name,
            phone: body.phone,
            consent: body.consent === true || body.consent === 'true'
        };
        if (!dto.consent)
            throw new common_1.BadRequestException('Необходимо согласие на обработку персональных данных');
        return this.productService.sendCoursePicker(dto);
    }
    async repairRequest(dto) {
        return this.productService.sendRepairRequest(dto);
    }
    sendOrderToEmail2(userId, body) {
        return this.productService.sendOrderToEmail2(userId, body);
    }
    sendOrderToEmail4(body) {
        return this.productService.sendOrderToEmail4(body);
    }
    searchProducts(query) {
        return this.productService.searchProducts(query);
    }
    findAll(page, limit) {
        return this.productService.findAll(+page, +limit);
    }
    getProductsByCategorySlug(slug, page, limit) {
        return this.productService.getProductsByCategorySlug(+page, +limit, slug);
    }
    getProductsByCategoryId(categoryId, page, limit) {
        return this.productService.getProductsByCategoryId(+page, +limit, +categoryId);
    }
    findOne(id) {
        return this.productService.findOne(+id);
    }
    updateVariant(id, updateProductDto) {
        return this.productService.updateVariant(id, updateProductDto);
    }
    async update(id, updateProductDto, files) {
        console.log('🔄 Updating product:', id);
        console.log('📦 Update DTO:', updateProductDto);
        console.log('📁 Files received:', files?.length || 0);
        return this.productService.update(id, updateProductDto, files);
    }
    removeVariant(id) {
        return this.productService.removeProductVariant(id);
    }
    async removeImage(variantId, imageId) {
        return this.productService.removeImage(variantId, imageId);
    }
    remove(id) {
        return this.productService.remove(+id);
    }
    findBySlug(slug) {
        return this.productService.findBySlug(slug);
    }
    sendOrderToEmail3(userId, body) {
        return this.productService.sendOrderToEmail3(userId, body.product, body.totalPrice);
    }
    sendOrderToEmail(body) {
        return this.productService.sendOrderToEmail(body.product, body.totalPrice, body.fio, body.phone, body.email, body.memory, body.color);
    }
    async getFeedXml() {
        return this.productService.getYandexFeed();
    }
    async getFeedYml() {
        return this.productService.getYandexFeed();
    }
    async exportAll(res) {
        const yml = await this.productService.getYandexFeed();
        const csv = await this.productService.getCsvFeed();
        res.set({
            'Content-Type': 'application/zip',
            'Content-Disposition': 'attachment; filename="export.zip"',
        });
        const { ZipArchive } = require('archiver');
        const archive = new ZipArchive({
            zlib: { level: 9 }
        });
        archive.on('error', (err) => {
            throw err;
        });
        archive.pipe(res);
        archive.append(yml, { name: 'feed.yml' });
        archive.append(csv, { name: 'products.csv' });
        await archive.finalize();
    }
};
exports.ProductController = ProductController;
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('goods', 'Товары'),
    (0, common_1.Post)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.AnyFilesInterceptor)({ limits: upload_limits_1.MANY_FILES })),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.CreateProductDto, Array]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "create", null);
__decorate([
    (0, common_1.UseGuards)(rate_limit_1.RateLimitGuard),
    (0, rate_limit_1.RateLimit)({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' }),
    (0, common_1.Post)("help"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.HelpDto]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "sendHelp", null);
__decorate([
    (0, common_1.UseGuards)(rate_limit_1.RateLimitGuard),
    (0, rate_limit_1.RateLimit)({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' }),
    (0, common_1.Post)('trade-in-request'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.TradeInDto]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "sendTradeInRequest", null);
__decorate([
    (0, common_1.UseGuards)(rate_limit_1.RateLimitGuard),
    (0, rate_limit_1.RateLimit)({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' }),
    (0, common_1.Post)('course-picker'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "sendCoursePicker", null);
__decorate([
    (0, common_1.UseGuards)(rate_limit_1.RateLimitGuard),
    (0, rate_limit_1.RateLimit)({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' }),
    (0, common_1.Post)('repair-request'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.RepairRequestDto]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "repairRequest", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    (0, common_1.Post)("send-order2/:userId"),
    __param(0, (0, common_1.Param)("userId")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "sendOrderToEmail2", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    (0, common_1.Post)("send-order4"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "sendOrderToEmail4", null);
__decorate([
    (0, common_1.Get)("search/:query"),
    __param(0, (0, common_1.Param)('query')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "searchProducts", null);
__decorate([
    (0, common_1.Get)("all/:page/:limit"),
    __param(0, (0, common_1.Param)('page')),
    __param(1, (0, common_1.Param)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)("/category/slug/:slug/:page/:limit"),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Param)('page')),
    __param(2, (0, common_1.Param)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "getProductsByCategorySlug", null);
__decorate([
    (0, common_1.Get)("/category/:categoryId/:page/:limit"),
    __param(0, (0, common_1.Param)('categoryId')),
    __param(1, (0, common_1.Param)('page')),
    __param(2, (0, common_1.Param)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Number]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "getProductsByCategoryId", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "findOne", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('goods', 'Товары'),
    (0, common_1.Patch)('variant/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_product_dto_1.UpdateVariantDto]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "updateVariant", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('goods', 'Товары'),
    (0, common_1.Patch)(':id'),
    (0, common_1.UseInterceptors)((0, platform_express_1.AnyFilesInterceptor)({ limits: upload_limits_1.MANY_FILES })),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_product_dto_1.UpdateProductDto, Array]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "update", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('goods', 'Товары'),
    (0, common_1.Delete)('variant/remove/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "removeVariant", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('goods', 'Товары'),
    (0, common_1.Delete)('variant/:variantId/images/:imageId'),
    __param(0, (0, common_1.Param)('variantId')),
    __param(1, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "removeImage", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('goods', 'Товары'),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)("slug/:slug"),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    (0, common_1.Post)("send-order3/:userId"),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "sendOrderToEmail3", null);
__decorate([
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    (0, common_1.Post)("quick-order"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "sendOrderToEmail", null);
__decorate([
    (0, common_1.Get)('feed/xml'),
    (0, common_1.Header)('Content-Type', 'application/xml'),
    (0, common_1.Header)('Content-Disposition', 'attachment; filename="feed.xml"'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "getFeedXml", null);
__decorate([
    (0, common_1.Get)('feed/yml'),
    (0, common_1.Header)('Content-Type', 'application/xml'),
    (0, common_1.Header)('Content-Disposition', 'attachment; filename="feed.yml"'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "getFeedYml", null);
__decorate([
    (0, common_1.Get)('export/all'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "exportAll", null);
exports.ProductController = ProductController = __decorate([
    (0, common_1.Controller)('product'),
    __metadata("design:paramtypes", [product_service_1.ProductService, bot_service_1.OrderService])
], ProductController);
//# sourceMappingURL=product.controller.js.map