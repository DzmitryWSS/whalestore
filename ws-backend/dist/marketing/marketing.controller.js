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
exports.CampaignController = exports.PromoController = void 0;
const common_1 = require("@nestjs/common");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const marketing_dto_1 = require("./marketing.dto");
const marketing_service_1 = require("./marketing.service");
const rate_limit_1 = require("../common/rate-limit");
let PromoController = class PromoController {
    constructor(m) {
        this.m = m;
    }
    check(dto) {
        return this.m.checkPromo(dto.code, dto.sum);
    }
    list() { return this.m.promos(); }
    create(dto) { return this.m.createPromo(dto); }
    update(id, dto) { return this.m.updatePromo(id, dto); }
    remove(id) { return this.m.removePromo(id); }
};
exports.PromoController = PromoController;
__decorate([
    (0, common_1.Post)('check'),
    (0, common_1.HttpCode)(200),
    (0, common_1.UseGuards)(rate_limit_1.RateLimitGuard),
    (0, rate_limit_1.RateLimit)({ name: 'promo-check-ip', limit: 30, windowSec: 60, by: 'ip' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [marketing_dto_1.PromoCheckDto]),
    __metadata("design:returntype", void 0)
], PromoController.prototype, "check", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('promos', 'Промокоды'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PromoController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('promos', 'Промокоды'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [marketing_dto_1.PromoDto]),
    __metadata("design:returntype", void 0)
], PromoController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('promos', 'Промокоды'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, marketing_dto_1.PromoPatchDto]),
    __metadata("design:returntype", void 0)
], PromoController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('promos', 'Промокоды'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromoController.prototype, "remove", null);
exports.PromoController = PromoController = __decorate([
    (0, common_1.Controller)('promo'),
    __metadata("design:paramtypes", [marketing_service_1.MarketingService])
], PromoController);
let CampaignController = class CampaignController {
    constructor(m) {
        this.m = m;
    }
    active(place) { return this.m.activeCampaigns(place); }
    list() { return this.m.campaigns(); }
    create(dto) { return this.m.createCampaign(dto); }
    update(id, dto) { return this.m.updateCampaign(id, dto); }
    remove(id) { return this.m.removeCampaign(id); }
};
exports.CampaignController = CampaignController;
__decorate([
    (0, common_1.Get)('active'),
    __param(0, (0, common_1.Query)('place')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CampaignController.prototype, "active", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('banners', 'Акции и баннеры'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CampaignController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('banners', 'Акции и баннеры'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [marketing_dto_1.CampaignDto]),
    __metadata("design:returntype", void 0)
], CampaignController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('banners', 'Акции и баннеры'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CampaignController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('banners', 'Акции и баннеры'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CampaignController.prototype, "remove", null);
exports.CampaignController = CampaignController = __decorate([
    (0, common_1.Controller)('campaign'),
    __metadata("design:paramtypes", [marketing_service_1.MarketingService])
], CampaignController);
//# sourceMappingURL=marketing.controller.js.map