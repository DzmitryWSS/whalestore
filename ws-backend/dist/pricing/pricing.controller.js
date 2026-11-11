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
exports.PricingController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const prisma_service_1 = require("../prisma.service");
const settings_service_1 = require("../settings/settings.service");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
class BulkPriceDto {
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BulkPriceDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BulkPriceDto.prototype, "brandId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BulkPriceDto.prototype, "value", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['pct', 'rub']),
    __metadata("design:type", String)
], BulkPriceDto.prototype, "unit", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], BulkPriceDto.prototype, "preview", void 0);
let PricingController = class PricingController {
    constructor(prisma, settings) {
        this.prisma = prisma;
        this.settings = settings;
    }
    async bulk(dto) {
        if (!dto.value)
            throw new common_1.BadRequestException('Укажите изменение');
        const round = Number((await this.settings.get('price'))?.round) || 10;
        const where = { price: { gt: 0 } };
        if (dto.category || dto.brandId)
            where.product = { ...(dto.category ? { category: { slug: dto.category } } : {}), ...(dto.brandId ? { brandId: dto.brandId } : {}) };
        const variants = await this.prisma.productVariant.findMany({ where, include: { simTypes: true } });
        const next = (p) => Math.max(0, Math.round((dto.unit === 'pct' ? p * (1 + dto.value / 100) : p + dto.value) / round) * round);
        const sample = variants.slice(0, 5).map(v => ({ id: v.id, from: v.price, to: next(v.price) }));
        if (dto.preview)
            return { count: variants.length, sample };
        await this.prisma.$transaction(async (tx) => {
            for (const v of variants) {
                await tx.productVariant.update({ where: { id: v.id }, data: { price: next(v.price) } });
                for (const s of v.simTypes)
                    if (s.price && s.price > 0)
                        await tx.productVariantSimType.update({ where: { id: s.id }, data: { price: next(s.price) } });
            }
        }, { timeout: 120_000 });
        return { count: variants.length, sample };
    }
};
exports.PricingController = PricingController;
__decorate([
    (0, common_1.Post)('bulk'),
    (0, staff_decorators_1.Section)('price', 'Цены и оплата'),
    (0, staff_decorators_1.Audit)('Групповое изменение цен'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BulkPriceDto]),
    __metadata("design:returntype", Promise)
], PricingController.prototype, "bulk", null);
exports.PricingController = PricingController = __decorate([
    (0, common_1.Controller)('pricing'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, settings_service_1.SettingsService])
], PricingController);
//# sourceMappingURL=pricing.controller.js.map