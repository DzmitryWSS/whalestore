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
exports.ServiceModelController = void 0;
const common_1 = require("@nestjs/common");
const service_model_service_1 = require("./service-model.service");
const create_service_model_dto_1 = require("./dto/create-service-model.dto");
const update_service_model_dto_1 = require("./dto/update-service-model.dto");
const admin_guard_1 = require("../auth/admin.guard");
let ServiceModelController = class ServiceModelController {
    constructor(serviceModelService) {
        this.serviceModelService = serviceModelService;
    }
    create(createServiceModelDto) {
        return this.serviceModelService.create(createServiceModelDto);
    }
    findAll(page, limit) {
        return this.serviceModelService.findAll(+page, +limit);
    }
    findBySlug(slug) {
        return this.serviceModelService.findBySlug(slug);
    }
    findOne(id) {
        return this.serviceModelService.findOne(id);
    }
    update(id, updateServiceModelDto) {
        return this.serviceModelService.update(id, updateServiceModelDto);
    }
    remove(id) {
        return this.serviceModelService.remove(id);
    }
};
exports.ServiceModelController = ServiceModelController;
__decorate([
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_service_model_dto_1.CreateServiceModelDto]),
    __metadata("design:returntype", void 0)
], ServiceModelController.prototype, "create", null);
__decorate([
    (0, common_1.Get)("page/:page/:limit"),
    __param(0, (0, common_1.Param)('page')),
    __param(1, (0, common_1.Param)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], ServiceModelController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ServiceModelController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ServiceModelController.prototype, "findOne", null);
__decorate([
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_service_model_dto_1.UpdateServiceModelDto]),
    __metadata("design:returntype", void 0)
], ServiceModelController.prototype, "update", null);
__decorate([
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ServiceModelController.prototype, "remove", null);
exports.ServiceModelController = ServiceModelController = __decorate([
    (0, common_1.Controller)('service-model'),
    __metadata("design:paramtypes", [service_model_service_1.ServiceModelService])
], ServiceModelController);
//# sourceMappingURL=service-model.controller.js.map