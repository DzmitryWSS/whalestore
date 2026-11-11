import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { SettingsService } from 'src/settings/settings.service';
import { FEED_DEFAULTS, FeedConfig, FeedFormat, FeedRow, normalizeConfig, renderFeed, toRows } from './feed.builder';

const SITE = (process.env.FEED_SITE_URL || 'https://whalestore.ru').replace(/\/+$/, '');
const API = (process.env.FEED_API_URL || 'https://api.whalestore.ru').replace(/\/+$/, '');
const SHOP = 'Whale Store';

@Injectable()
export class FeedService {
  // публичную ссылку могут дёргать часто — каталог пересобираем не чаще раза в минуту
  private cache = new Map<string, { at: number; rows: FeedRow[] }>();

  constructor(private prisma: PrismaService, private settings: SettingsService) { }

  // сохранённые в админке настройки фида
  async config(): Promise<FeedConfig> {
    return normalizeConfig(await this.settings.get('productfeed'), FEED_DEFAULTS);
  }

  // все предложения (вариант товара × тип SIM = строка); видимые разделы, цена больше нуля
  async rows(onlyAvailable: boolean, fresh = false): Promise<FeedRow[]> {
    const key = onlyAvailable ? 'a' : 'all';
    const hit = this.cache.get(key);
    if (!fresh && hit && Date.now() - hit.at < 60_000) return hit.rows;

    const products = await this.prisma.product.findMany({
      where: { category: { hidden: false }, ...(onlyAvailable ? { isAvailable: true } : {}) },
      orderBy: [{ categoryId: 'asc' }, { id: 'asc' }],
      select: {
        id: true, title: true, slug: true, article: true, description: true, categoryId: true,
        category: { select: { id: true, name: true } },
        brand: { select: { name: true } },
        variants: {
          where: { OR: [{ price: { gt: 0 } }, { simTypes: { some: { price: { gt: 0 } } } }], ...(onlyAvailable ? { isAvailable: true } : {}) },
          orderBy: { createdAt: 'asc' },
          select: {
            id: true, price: true, oldPrice: true, isAvailable: true, description: true, images: true, diagonal: true, size: true,
            memory: { select: { name: true } }, color: { select: { name: true } }, simType: { select: { name: true } },
            simTypes: { where: { price: { gt: 0 } }, select: { id: true, simTypeId: true, price: true, simType: { select: { name: true } } } },
          },
        },
      },
    });

    const rows = products.flatMap(p => p.variants.flatMap(v => toRows(p, v, { site: SITE, api: API })));
    this.cache.set(key, { at: Date.now(), rows });
    return rows;
  }

  // разделы, из которых можно выбирать (с числом предложений при текущем «только в наличии»)
  async categories(onlyAvailable: boolean) {
    const all = await this.prisma.category.findMany({ where: { hidden: false }, orderBy: [{ order: 'asc' }, { id: 'asc' }], select: { id: true, name: true } });
    const rows = await this.rows(onlyAvailable, true);
    const count = new Map<number, number>();
    for (const r of rows) count.set(r.categoryId, (count.get(r.categoryId) || 0) + 1);
    return all.map(c => ({ id: c.id, name: c.name, count: count.get(c.id) || 0 }));
  }

  filter(rows: FeedRow[], cfg: FeedConfig) {
    if (!cfg.categoryIds.length) return rows;
    const set = new Set(cfg.categoryIds);
    return rows.filter(r => set.has(r.categoryId));
  }

  async render(fmt: FeedFormat, cfg: FeedConfig, fresh = false) {
    const rows = this.filter(await this.rows(cfg.onlyAvailable, fresh), cfg);
    return renderFeed(fmt, rows, { site: SITE, shop: SHOP, currency: cfg.currency, delimiter: cfg.delimiter });
  }
}
