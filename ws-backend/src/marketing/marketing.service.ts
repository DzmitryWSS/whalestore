import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomInt } from 'crypto';
import { PrismaService } from 'src/prisma.service';
import { CampaignDto, PromoDto, PromoPatchDto } from './marketing.dto';

const day = (v?: string | null) => (v ? new Date(v) : null);
const endOfDay = (v?: string | null) => (v ? new Date(new Date(v).getTime() + 86_400_000 - 1) : null);

@Injectable()
export class MarketingService {
  constructor(private prisma: PrismaService) { }

  // ---------- промокоды ----------
  promos() {
    return this.prisma.promo.findMany({ orderBy: { createdAt: 'desc' } });
  }

  createPromo(dto: PromoDto) {
    return this.prisma.promo.create({
      data: { code: dto.code.trim().toUpperCase(), type: dto.type, value: dto.value, minSum: dto.minSum ?? 0, until: endOfDay(dto.until), limit: dto.limit ?? 0, on: dto.on ?? true },
    }).catch(() => { throw new BadRequestException('Такой код уже есть'); });
  }

  async updatePromo(id: string, dto: PromoPatchDto) {
    const data: any = { ...dto };
    if (dto.code) data.code = dto.code.trim().toUpperCase();
    if ('until' in dto) data.until = endOfDay(dto.until);
    return this.prisma.promo.update({ where: { id }, data }).catch(() => { throw new BadRequestException('Не удалось сохранить (код занят?)'); });
  }

  removePromo(id: string) {
    return this.prisma.promo.delete({ where: { id } }).then(() => ({ ok: true }));
  }

  // для корзины: проверка кода и размер скидки
  async checkPromo(codeRaw: string, sum: number) {
    const p = await this.prisma.promo.findUnique({ where: { code: String(codeRaw).trim().toUpperCase() } });
    const fail = (message: string) => ({ ok: false, message });
    if (!p || !p.on) return fail('Промокод не найден');
    if (p.until && p.until < new Date()) return fail('Срок действия промокода истёк');
    if (p.limit && p.used >= p.limit) return fail('Промокод уже использован максимальное число раз');
    if (sum < p.minSum) return fail(`Промокод действует от ${p.minSum.toLocaleString('ru-RU')} ₽`);
    const discount = Math.min(sum, p.type === 'PCT' ? Math.round((sum * p.value) / 100) : p.value);
    return { ok: true, code: p.code, type: p.type, value: p.value, discount };
  }

  // вызывается при оформлении заказа: считает использование
  async redeemPromo(code: string, sum: number) {
    const r: any = await this.checkPromo(code, sum);
    if (!r.ok) return r;
    await this.prisma.promo.update({ where: { code: r.code }, data: { used: { increment: 1 } } });
    return r;
  }

  // ---------- акции и баннеры ----------
  campaigns() {
    return this.prisma.campaign.findMany({ orderBy: { createdAt: 'desc' } });
  }

  createCampaign(dto: CampaignDto) {
    return this.prisma.campaign.create({ data: { title: dto.title, text: dto.text || '', link: dto.link || '', place: dto.place || 'PROMO', from: day(dto.from), to: endOfDay(dto.to), on: dto.on ?? true } });
  }

  updateCampaign(id: string, dto: Partial<CampaignDto>) {
    const data: any = { ...dto };
    if ('from' in dto) data.from = day(dto.from);
    if ('to' in dto) data.to = endOfDay(dto.to);
    return this.prisma.campaign.update({ where: { id }, data });
  }

  removeCampaign(id: string) {
    return this.prisma.campaign.delete({ where: { id } }).then(() => ({ ok: true }));
  }

  // для сайта: только идущие сейчас (включены и в пределах дат)
  activeCampaigns(place?: string) {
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
}
