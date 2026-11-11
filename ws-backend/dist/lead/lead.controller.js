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
exports.LeadController = void 0;
const common_1 = require("@nestjs/common");
const admin_guard_1 = require("../auth/admin.guard");
const create_lead_dto_1 = require("./dto/create-lead.dto");
const lead_service_1 = require("./lead.service");
const client_ip_1 = require("../common/client-ip");
const safe_equal_1 = require("../common/safe-equal");
let LeadController = class LeadController {
    constructor(leads) {
        this.leads = leads;
    }
    create(dto, req) {
        if (dto.consent !== true)
            throw new common_1.BadRequestException('Необходимо согласие на обработку персональных данных');
        const ip = (0, client_ip_1.clientIp)(req);
        return this.leads.create(dto, ip);
    }
    chat(dto, req) {
        const ip = (0, client_ip_1.clientIp)(req);
        return this.leads.chat(dto, ip);
    }
    async webhook(update, secret) {
        const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
        if (!expected || !(0, safe_equal_1.safeEqual)(secret, expected))
            throw new common_1.UnauthorizedException();
        if (update?.callback_query)
            await this.leads.handleCallback(update.callback_query);
        return { ok: true };
    }
    findAll(page = '1', limit = '30', type, status) {
        return this.leads.findAll(Math.max(+page || 1, 1), Math.min(Math.max(+limit || 30, 1), 100), type, status);
    }
    findOne(id) {
        return this.leads.findOne(id);
    }
    updateStatus(id, dto) {
        return this.leads.updateStatus(id, dto);
    }
    resend(id) {
        return this.leads.resend(id);
    }
};
exports.LeadController = LeadController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_lead_dto_1.CreateLeadDto, Object]),
    __metadata("design:returntype", void 0)
], LeadController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('chat'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_lead_dto_1.ChatMessageDto, Object]),
    __metadata("design:returntype", void 0)
], LeadController.prototype, "chat", null);
__decorate([
    (0, common_1.Post)('tg-webhook'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-telegram-bot-api-secret-token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LeadController.prototype, "webhook", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('type')),
    __param(3, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", void 0)
], LeadController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LeadController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_lead_dto_1.UpdateLeadStatusDto]),
    __metadata("design:returntype", void 0)
], LeadController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)(':id/resend'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LeadController.prototype, "resend", null);
exports.LeadController = LeadController = __decorate([
    (0, common_1.Controller)('lead'),
    __metadata("design:paramtypes", [lead_service_1.LeadService])
], LeadController);
//# sourceMappingURL=lead.controller.js.map