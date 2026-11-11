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
exports.PricelistController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const prisma_service_1 = require("../prisma.service");
const settings_service_1 = require("../settings/settings.service");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const lead_telegram_service_1 = require("../lead/lead-telegram.service");
const pricelist_parser_1 = require("./pricelist.parser");
class ParseDto {
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(60000),
    __metadata("design:type", String)
], ParseDto.prototype, "text", void 0);
class ApplyItem {
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ApplyItem.prototype, "variantId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ApplyItem.prototype, "simId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ApplyItem.prototype, "price", void 0);
class ApplyDto {
}
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMaxSize)(2000),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ApplyItem),
    __metadata("design:type", Array)
], ApplyDto.prototype, "items", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], ApplyDto.prototype, "markOut", void 0);
const stamp = () => new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
let PricelistController = class PricelistController {
    constructor(prisma, settings, tg) {
        this.prisma = prisma;
        this.settings = settings;
        this.tg = tg;
    }
    async catalog() {
        const rows = await this.prisma.product.findMany({
            select: { id: true, title: true, variants: { select: { id: true, price: true, isAvailable: true, memory: { select: { name: true } }, color: { select: { name: true } }, simTypes: { select: { id: true, price: true, simType: { select: { name: true } } } } } } },
        });
        return rows.map(p => ({
            id: p.id, title: p.title,
            variants: p.variants.map(v => ({ id: v.id, mem: v.memory?.name || '', color: v.color?.name || '', price: v.price, available: v.isAvailable, sims: v.simTypes.map(s => ({ id: s.id, name: s.simType?.name || '', price: s.price })) })),
        }));
    }
    async parse(dto) {
        const cfg = (await this.settings.get('tg')) || {};
        const products = await this.catalog();
        const rows = (0, pricelist_parser_1.parsePricelist)(dto.text, products, { aliases: cfg.aliases, markup: Number(cfg.markup) || 0 });
        const mentioned = new Set(rows.filter(r => r.productId).map(r => r.productId));
        const seen = new Set(rows.filter(r => r.variantId).map(r => r.variantId));
        const missing = products.filter(p => mentioned.has(p.id)).flatMap(p => p.variants.filter(v => v.available && !seen.has(v.id)).map(v => v.id));
        return { rows, missing: cfg.missing === 'out' ? missing : [] };
    }
    async apply(dto) {
        let changed = 0;
        await this.prisma.$transaction(async (tx) => {
            for (const it of dto.items) {
                if (it.simId)
                    await tx.productVariantSimType.update({ where: { id: it.simId }, data: { price: it.price } });
                else
                    await tx.productVariant.update({ where: { id: it.variantId }, data: { price: it.price, isAvailable: true } });
                changed++;
            }
            if (dto.markOut?.length)
                await tx.productVariant.updateMany({ where: { id: { in: dto.markOut } }, data: { isAvailable: false } });
        }, { timeout: 60_000 });
        const cfg = (await this.settings.get('tg')) || {};
        await this.settings.set('tg', { ...cfg, log: [{ t: stamp(), s: `Обновлено цен: ${changed}${dto.markOut?.length ? `, снято с наличия: ${dto.markOut.length}` : ''}` }, ...(cfg.log || [])].slice(0, 30) });
        return { changed, markedOut: dto.markOut?.length || 0 };
    }
    async connect() {
        const cfg = (await this.settings.get('tg')) || {};
        if (!cfg.token || !cfg.chat)
            throw new common_1.BadRequestException('Укажите токен и канал');
        try {
            await this.tg.probe(cfg.token, cfg.chat);
            await this.settings.set('tg', { ...cfg, connected: true, log: [{ t: stamp(), s: `Подключено: ${cfg.chat}` }, ...(cfg.log || [])].slice(0, 30) });
            return { ok: true };
        }
        catch (e) {
            const msg = String(e?.response?.body?.description || e?.message || e);
            await this.settings.set('tg', { ...cfg, connected: false });
            throw new common_1.BadRequestException(`Telegram: ${msg}`);
        }
    }
};
exports.PricelistController = PricelistController;
__decorate([
    (0, common_1.Post)('parse'),
    (0, staff_decorators_1.Section)('tg', 'Прайсы из Telegram'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ParseDto]),
    __metadata("design:returntype", Promise)
], PricelistController.prototype, "parse", null);
__decorate([
    (0, common_1.Post)('apply'),
    (0, staff_decorators_1.Section)('tg', 'Прайсы из Telegram'),
    (0, staff_decorators_1.Audit)('Применён прайс из Telegram'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ApplyDto]),
    __metadata("design:returntype", Promise)
], PricelistController.prototype, "apply", null);
__decorate([
    (0, common_1.Post)('connect'),
    (0, staff_decorators_1.Section)('tg', 'Прайсы из Telegram'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PricelistController.prototype, "connect", null);
exports.PricelistController = PricelistController = __decorate([
    (0, common_1.Controller)('pricelist'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, settings_service_1.SettingsService, lead_telegram_service_1.LeadTelegramService])
], PricelistController);
//# sourceMappingURL=pricelist.controller.js.map