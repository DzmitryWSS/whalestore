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
exports.UsedController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const used_dto_1 = require("./used.dto");
let UsedController = class UsedController {
    constructor(prisma) {
        this.prisma = prisma;
    }
    list() {
        return this.prisma.usedDevice.findMany({
            where: { inStock: true },
            orderBy: [{ sort: 'asc' }, { createdAt: 'desc' }],
            select: { id: true, name: true, memory: true, color: true, hex: true, price: true, condition: true, battery: true, kit: true, warranty: true, note: true, photos: true },
        });
    }
    all() {
        return this.prisma.usedDevice.findMany({ orderBy: [{ sort: 'asc' }, { createdAt: 'desc' }] });
    }
    create(dto) {
        return this.prisma.usedDevice.create({ data: { ...dto, photos: (dto.photos || []) } });
    }
    update(id, dto) {
        return this.prisma.usedDevice.update({ where: { id }, data: { ...dto, photos: dto.photos } });
    }
    remove(id) {
        return this.prisma.usedDevice.delete({ where: { id } }).then(() => ({ ok: true }));
    }
};
exports.UsedController = UsedController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UsedController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('used', 'Б/У техника'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UsedController.prototype, "all", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('used', 'Б/У техника'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [used_dto_1.UsedDto]),
    __metadata("design:returntype", void 0)
], UsedController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('used', 'Б/У техника'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, used_dto_1.UsedPatchDto]),
    __metadata("design:returntype", void 0)
], UsedController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('used', 'Б/У техника'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsedController.prototype, "remove", null);
exports.UsedController = UsedController = __decorate([
    (0, common_1.Controller)('used'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsedController);
//# sourceMappingURL=used.controller.js.map