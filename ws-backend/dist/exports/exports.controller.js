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
exports.ExportsController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const settings_service_1 = require("../settings/settings.service");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const x = (s) => String(s ?? '').replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
const stamp = () => new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
let ExportsController = class ExportsController {
    constructor(prisma, settings) {
        this.prisma = prisma;
        this.settings = settings;
    }
    async avitoItems() {
        const cfg = (await this.settings.get('exports'))?.avito || {};
        const used = await this.prisma.usedDevice.findMany({ where: { inStock: true }, orderBy: { createdAt: 'desc' } });
        return { cfg, items: used.filter(u => cfg.items?.[u.id] !== false) };
    }
    async avito(res) {
        const { cfg, items } = await this.avitoItems();
        if (!cfg.on)
            throw new common_1.NotFoundException('Выгрузка отключена');
        const ads = items.map(u => `  <Ad>
    <Id>ws-used-${x(u.id)}</Id>
    <Category>Телефоны</Category>
    <GoodsType>Мобильные телефоны</GoodsType>
    <AdType>Товар приобретен на продажу</AdType>
    <Title>${x(`${u.name} ${u.memory}`.trim())}</Title>
    <Description>${x(`${u.name} ${u.memory} ${u.color}. Состояние: ${u.condition}. Аккумулятор: ${u.battery}%. Комплект: ${u.kit}. Гарантия магазина: ${u.warranty}. ${u.note}`.replace(/\s+/g, ' ').trim())}</Description>
    <Price>${u.price}</Price>
    <Condition>Б/у</Condition>
    <Images>${(u.photos || []).map(p => `<Image url="${x(p)}"/>`).join('')}</Images>
  </Ad>`).join('\n');
        res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<Ads formatVersion="3" target="Avito.ru">\n${ads}\n</Ads>`);
    }
    async avitoRun() {
        const { cfg, items } = await this.avitoItems();
        const all = (await this.settings.get('exports')) || {};
        all.avito = { ...cfg, last: stamp(), log: [{ t: stamp(), s: `Выгружено объявлений: ${items.length}` }, ...(cfg.log || [])].slice(0, 20) };
        await this.settings.set('exports', all);
        return { count: items.length, last: all.avito.last };
    }
    async ybCheck() {
        const all = (await this.settings.get('exports')) || {};
        const yb = all.yb || {};
        const variants = await this.prisma.productVariant.findMany({ where: { isAvailable: true, price: { gt: 0 } }, select: { id: true, price: true } });
        const now = Object.fromEntries(variants.map(v => [v.id, v.price]));
        const snap = yb.snap || null;
        let dropPct = 0, maxPricePct = 0;
        if (snap) {
            const prev = Object.keys(snap);
            const gone = prev.filter(k => !(k in now)).length;
            dropPct = prev.length ? Math.round((gone / prev.length) * 100) : 0;
            for (const k of prev)
                if (k in now && snap[k] > 0)
                    maxPricePct = Math.max(maxPricePct, Math.round((Math.abs(now[k] - snap[k]) / snap[k]) * 100));
        }
        const blocked = !!snap && (dropPct > (yb.maxDrop ?? 20) || maxPricePct > (yb.maxPrice ?? 30));
        const msg = blocked ? `Заблокировано: пропало ${dropPct}%, цена изменилась до ${maxPricePct}%` : `Фид в порядке: ${variants.length} позиций${snap ? `, пропало ${dropPct}%, цена до ${maxPricePct}%` : ' (первая проверка)'}`;
        const publish = !blocked && yb.mode === 'auto';
        all.yb = { ...yb, last: stamp(), ...(publish || !snap ? { snap: now } : {}), log: [{ t: stamp(), s: msg + (publish ? ' · опубликовано' : '') }, ...(yb.log || [])].slice(0, 20) };
        await this.settings.set('exports', all);
        return { total: variants.length, dropPct, maxPricePct, blocked, message: msg, published: publish };
    }
};
exports.ExportsController = ExportsController;
__decorate([
    (0, common_1.Get)('avito.xml'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExportsController.prototype, "avito", null);
__decorate([
    (0, common_1.Post)('avito/run'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('exports', 'Авито и Яндекс Бизнес'),
    (0, staff_decorators_1.Audit)('Выгрузка на Авито'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExportsController.prototype, "avitoRun", null);
__decorate([
    (0, common_1.Post)('yb/check'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('exports', 'Авито и Яндекс Бизнес'),
    (0, staff_decorators_1.Audit)('Проверка фида Яндекс Бизнеса'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExportsController.prototype, "ybCheck", null);
exports.ExportsController = ExportsController = __decorate([
    (0, common_1.Controller)('exports'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, settings_service_1.SettingsService])
], ExportsController);
//# sourceMappingURL=exports.controller.js.map