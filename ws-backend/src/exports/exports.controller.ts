import { BadRequestException, Controller, Get, NotFoundException, Param, Post, Query, Res, UseGuards, UseInterceptors } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from 'src/prisma.service';
import { FEED_FORMATS, FEED_MIME, FeedFormat, normalizeConfig } from './feed.builder';
import { FeedService } from './feed.service';
import { SettingsService } from 'src/settings/settings.service';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Audit, Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';

const x = (s: any) => String(s ?? '').replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
const stamp = () => new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Выгрузки: Авито (Б/У) и проверка фида для Яндекс Бизнеса
@Controller('exports')
export class ExportsController {
  constructor(private prisma: PrismaService, private settings: SettingsService, private feed: FeedService) { }

  // ── фид товаров (CSV / XML / YML) ──────────────────────────────
  // публичные ссылки для площадок: работают, пока фид включён в админке, и берут сохранённые там настройки
  private async feedPublic(fmt: FeedFormat, res: Response) {
    const cfg = await this.feed.config();
    if (!cfg.on) throw new NotFoundException('Фид отключён');
    res.type(FEED_MIME[fmt]).send(await this.feed.render(fmt, cfg));
  }
  @Get('feed.csv') feedCsv(@Res() res: Response) { return this.feedPublic('csv', res); }
  @Get('feed.xml') feedXml(@Res() res: Response) { return this.feedPublic('xml', res); }
  @Get('feed.yml') feedYml(@Res() res: Response) { return this.feedPublic('yml', res); }

  // настройки, которые админ сейчас выбрал на странице (ещё не обязательно сохранённые): ?categories=1,2&available=1&currency=RUR&delimiter=;
  private async feedOpts(q: Record<string, string>) {
    const base = await this.feed.config();
    return normalizeConfig({
      categoryIds: q.categories === undefined ? undefined : String(q.categories).split(',').filter(Boolean).map(Number),
      onlyAvailable: q.available === undefined ? undefined : q.available !== '0',
      currency: q.currency,
      delimiter: q.delimiter,
    }, base);
  }

  // что попадёт в фид: числа, разделы и первые строки
  @Get('feed/preview') @UseGuards(StaffGuard) @Section('feed', 'Фид товаров')
  async feedPreview(@Query() q: Record<string, string>) {
    const cfg = await this.feedOpts(q);
    const rows = this.feed.filter(await this.feed.rows(cfg.onlyAvailable, true), cfg);
    return {
      total: rows.length,
      available: rows.filter(r => r.available).length,
      noPhoto: rows.filter(r => !r.pictures.length).length,
      noDescription: rows.filter(r => !r.description).length,
      categories: await this.feed.categories(cfg.onlyAvailable),
      // все позиции: страница показывает их списком с поиском (раньше были видны только первые 8)
      items: rows.slice(0, 5000).map(r => ({ id: r.id, name: r.name, category: r.category, sim: r.sim, price: r.price, oldPrice: r.oldPrice, available: r.available, photos: r.pictures.length })),
    };
  }

  // скачивание файла из админки
  @Get('feed/download/:fmt') @UseGuards(StaffGuard) @Section('feed', 'Фид товаров')
  async feedDownload(@Param('fmt') fmt: string, @Query() q: Record<string, string>, @Res() res: Response) {
    if (!FEED_FORMATS.includes(fmt as FeedFormat)) throw new BadRequestException('Формат: csv, xml или yml');
    const cfg = await this.feedOpts(q);
    const body = await this.feed.render(fmt as FeedFormat, cfg, true);
    const day = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Disposition', `attachment; filename="whalestore-feed-${day}.${fmt}"`);
    res.type(FEED_MIME[fmt as FeedFormat]).send(body);
  }

  private async avitoItems() {
    const cfg: any = (await this.settings.get('exports'))?.avito || {};
    const used = await this.prisma.usedDevice.findMany({ where: { inStock: true }, orderBy: { createdAt: 'desc' } });
    return { cfg, items: used.filter(u => cfg.items?.[u.id] !== false) };
  }

  // файл автозагрузки Авито: подставляется в личном кабинете Авито
  @Get('avito.xml')
  async avito(@Res() res: Response) {
    const { cfg, items } = await this.avitoItems();
    if (!cfg.on) throw new NotFoundException('Выгрузка отключена');
    const ads = items.map(u => `  <Ad>
    <Id>ws-used-${x(u.id)}</Id>
    <Category>Телефоны</Category>
    <GoodsType>Мобильные телефоны</GoodsType>
    <AdType>Товар приобретен на продажу</AdType>
    <Title>${x(`${u.name} ${u.memory}`.trim())}</Title>
    <Description>${x(`${u.name} ${u.memory} ${u.color}. Состояние: ${u.condition}. Аккумулятор: ${u.battery}%. Комплект: ${u.kit}. Гарантия магазина: ${u.warranty}. ${u.note}`.replace(/\s+/g, ' ').trim())}</Description>
    <Price>${u.price}</Price>
    <Condition>Б/у</Condition>
    <Images>${((u.photos as any[]) || []).map(p => `<Image url="${x(p)}"/>`).join('')}</Images>
  </Ad>`).join('\n');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<Ads formatVersion="3" target="Avito.ru">\n${ads}\n</Ads>`);
  }

  @Post('avito/run') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('exports', 'Авито и Яндекс Бизнес') @Audit('Выгрузка на Авито')
  async avitoRun() {
    const { cfg, items } = await this.avitoItems();
    const all: any = (await this.settings.get('exports')) || {};
    all.avito = { ...cfg, last: stamp(), log: [{ t: stamp(), s: `Выгружено объявлений: ${items.length}` }, ...(cfg.log || [])].slice(0, 20) };
    await this.settings.set('exports', all);
    return { count: items.length, last: all.avito.last };
  }

  // проверка фида Яндекс Бизнеса: не пропали ли товары и не прыгнули ли цены (защита от случайного стирания)
  @Post('yb/check') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('exports', 'Авито и Яндекс Бизнес') @Audit('Проверка фида Яндекс Бизнеса')
  async ybCheck() {
    const all: any = (await this.settings.get('exports')) || {};
    const yb = all.yb || {};
    const variants = await this.prisma.productVariant.findMany({ where: { isAvailable: true, price: { gt: 0 } }, select: { id: true, price: true } });
    const now: Record<string, number> = Object.fromEntries(variants.map(v => [v.id, v.price]));
    const snap: Record<string, number> | null = yb.snap || null;
    let dropPct = 0, maxPricePct = 0;
    if (snap) {
      const prev = Object.keys(snap);
      const gone = prev.filter(k => !(k in now)).length;
      dropPct = prev.length ? Math.round((gone / prev.length) * 100) : 0;
      for (const k of prev) if (k in now && snap[k] > 0) maxPricePct = Math.max(maxPricePct, Math.round((Math.abs(now[k] - snap[k]) / snap[k]) * 100));
    }
    const blocked = !!snap && (dropPct > (yb.maxDrop ?? 20) || maxPricePct > (yb.maxPrice ?? 30));
    const msg = blocked ? `Заблокировано: пропало ${dropPct}%, цена изменилась до ${maxPricePct}%` : `Фид в порядке: ${variants.length} позиций${snap ? `, пропало ${dropPct}%, цена до ${maxPricePct}%` : ' (первая проверка)'}`;
    const publish = !blocked && yb.mode === 'auto';
    all.yb = { ...yb, last: stamp(), ...(publish || !snap ? { snap: now } : {}), log: [{ t: stamp(), s: msg + (publish ? ' · опубликовано' : '') }, ...(yb.log || [])].slice(0, 20) };
    await this.settings.set('exports', all);
    return { total: variants.length, dropPct, maxPricePct, blocked, message: msg, published: publish };
  }
}
