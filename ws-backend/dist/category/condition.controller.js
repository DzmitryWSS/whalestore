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
exports.ConditionController = void 0;
const common_1 = require("@nestjs/common");
const condition_service_1 = require("./condition.service");
const create_condition_dto_1 = require("./dto/create-condition.dto");
const update_condition_dto_1 = require("./dto/update-condition.dto");
const admin_guard_1 = require("../auth/admin.guard");
const platform_express_1 = require("@nestjs/platform-express");
const upload_limits_1 = require("../file/upload-limits");
let ConditionController = class ConditionController {
    constructor(conditionService) {
        this.conditionService = conditionService;
    }
    create(createConditionDto, files) {
        return this.conditionService.create(createConditionDto, files ? files?.icon[0] : null);
    }
    findAll() {
        return this.conditionService.findAll();
    }
    setSlug() {
        return this.conditionService.setSlug();
    }
    findOne(id) {
        return this.conditionService.findOne(+id);
    }
    update(id, updateConditionDto, files) {
        return this.conditionService.update(+id, updateConditionDto, files?.icon?.[0] ?? null);
    }
    remove(id) {
        return this.conditionService.remove(+id);
    }
};
exports.ConditionController = ConditionController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([{ name: 'icon', maxCount: 1 }], { limits: upload_limits_1.ONE_FILE })),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_condition_dto_1.CreateConditionDto, Object]),
    __metadata("design:returntype", void 0)
], ConditionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ConditionController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)("set-slug"),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ConditionController.prototype, "setSlug", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ConditionController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([{ name: 'icon', maxCount: 1 }], { limits: upload_limits_1.ONE_FILE })),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_condition_dto_1.UpdateConditionDto, Object]),
    __metadata("design:returntype", void 0)
], ConditionController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ConditionController.prototype, "remove", null);
exports.ConditionController = ConditionController = __decorate([
    (0, common_1.Controller)('category'),
    __metadata("design:paramtypes", [condition_service_1.ConditionService])
], ConditionController);
//# sourceMappingURL=condition.controller.js.map