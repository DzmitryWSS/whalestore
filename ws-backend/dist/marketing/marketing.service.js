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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const day = (v) => (v ? new Date(v) : null);
const endOfDay = (v) => (v ? new Date(new Date(v).getTime() + 86_400_000 - 1) : null);
let MarketingService = class MarketingService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    promos() {
        return this.prisma.promo.findMany({ orderBy: { createdAt: 'desc' } });
    }
    createPromo(dto) {
        return this.prisma.promo.create({
            data: { code: dto.code.trim().toUpperCase(), type: dto.type, value: dto.value, minSum: dto.minSum ?? 0, until: endOfDay(dto.until), limit: dto.limit ?? 0, on: dto.on ?? true },
        }).catch(() => { throw new common_1.BadRequestException('Такой код уже есть'); });
    }
    async updatePromo(id, dto) {
        const data = { ...dto };
        if (dto.code)
            data.code = dto.code.trim().toUpperCase();
        if ('until' in dto)
            data.until = endOfDay(dto.until);
        return this.prisma.promo.update({ where: { id }, data }).catch(() => { throw new common_1.BadRequestException('Не удалось сохранить (код занят?)'); });
    }
    removePromo(id) {
        return this.prisma.promo.delete({ where: { id } }).then(() => ({ ok: true }));
    }
    async checkPromo(codeRaw, sum) {
        const p = await this.prisma.promo.findUnique({ where: { code: String(codeRaw).trim().toUpperCase() } });
        const fail = (message) => ({ ok: false, message });
        if (!p || !p.on)
            return fail('Промокод не найден');
        if (p.until && p.until < new Date())
            return fail('Срок действия промокода истёк');
        if (p.limit && p.used >= p.limit)
            return fail('Промокод уже использован максимальное число раз');
        if (sum < p.minSum)
            return fail(`Промокод действует от ${p.minSum.toLocaleString('ru-RU')} ₽`);
        const discount = Math.min(sum, p.type === 'PCT' ? Math.round((sum * p.value) / 100) : p.value);
        return { ok: true, code: p.code, type: p.type, value: p.value, discount };
    }
    async redeemPromo(code, sum) {
        const r = await this.checkPromo(code, sum);
        if (!r.ok)
            return r;
        await this.prisma.promo.update({ where: { code: r.code }, data: { used: { increment: 1 } } });
        return r;
    }
    campaigns() {
        return this.prisma.campaign.findMany({ orderBy: { createdAt: 'desc' } });
    }
    createCampaign(dto) {
        return this.prisma.campaign.create({ data: { title: dto.title, text: dto.text || '', link: dto.link || '', place: dto.place || 'PROMO', from: day(dto.from), to: endOfDay(dto.to), on: dto.on ?? true } });
    }
    updateCampaign(id, dto) {
        const data = { ...dto };
        if ('from' in dto)
            data.from = day(dto.from);
        if ('to' in dto)
            data.to = endOfDay(dto.to);
        return this.prisma.campaign.update({ where: { id }, data });
    }
    removeCampaign(id) {
        return this.prisma.campaign.delete({ where: { id } }).then(() => ({ ok: true }));
    }
    activeCampaigns(place) {
        const now = new Date();
        return this.prisma.campaign.findMany({
            where: {
                on: true,
                ...(place === 'HERO' || place === 'PROMO' ? { place } : {}),
                AND: [{ OR: [{ from: null }, { from: { lte: now } }] }, { OR: [{ to: null }, { to: { gte: now } }] }],
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.MarketingService = MarketingService;
exports.MarketingService = MarketingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MarketingService);
//# sourceMappingURL=marketing.service.js.map