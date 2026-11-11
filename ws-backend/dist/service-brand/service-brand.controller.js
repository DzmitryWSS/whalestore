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
exports.ServiceBrandController = void 0;
const common_1 = require("@nestjs/common");
const service_brand_service_1 = require("./service-brand.service");
const create_service_brand_dto_1 = require("./dto/create-service-brand.dto");
const update_service_brand_dto_1 = require("./dto/update-service-brand.dto");
const admin_guard_1 = require("../auth/admin.guard");
const platform_express_1 = require("@nestjs/platform-express");
const upload_limits_1 = require("../file/upload-limits");
let ServiceBrandController = class ServiceBrandController {
    constructor(serviceBrandService) {
        this.serviceBrandService = serviceBrandService;
    }
    create(createServiceBrandDto, files) {
        return this.serviceBrandService.create(createServiceBrandDto, files ? files?.image[0] : null);
    }
    findAll(page, limit) {
        return this.serviceBrandService.findAll(+page, +limit);
    }
    findAllByModel() {
        return this.serviceBrandService.findAllByModel();
    }
    getModelsByBrand(id) {
        return this.serviceBrandService.getModelsByBrand(id);
    }
    getModelByBrandSlug(slug) {
        return this.serviceBrandService.getModelByBrandSlug(slug);
    }
    findOne(id) {
        return this.serviceBrandService.findOne(id);
    }
    update(id, updateServiceBrandDto, files) {
        return this.serviceBrandService.update(id, updateServiceBrandDto, files?.image?.[0] ?? null);
    }
    remove(id) {
        return this.serviceBrandService.remove(id);
    }
};
exports.ServiceBrandController = ServiceBrandController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([{ name: 'image', maxCount: 1 }], { limits: upload_limits_1.ONE_FILE })),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_service_brand_dto_1.CreateServiceBrandDto, Object]),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "create", null);
__decorate([
    (0, common_1.Get)("page/:page/:limit"),
    __param(0, (0, common_1.Param)('page')),
    __param(1, (0, common_1.Param)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('by-model'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "findAllByModel", null);
__decorate([
    (0, common_1.Get)('service-brand/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "getModelsByBrand", null);
__decorate([
    (0, common_1.Get)('model/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "getModelByBrandSlug", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([{ name: 'image', maxCount: 1 }], { limits: upload_limits_1.ONE_FILE })),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_service_brand_dto_1.UpdateServiceBrandDto, Object]),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ServiceBrandController.prototype, "remove", null);
exports.ServiceBrandController = ServiceBrandController = __decorate([
    (0, common_1.Controller)('service-brand'),
    __metadata("design:paramtypes", [service_brand_service_1.ServiceBrandService])
], ServiceBrandController);
//# sourceMappingURL=service-brand.controller.js.map