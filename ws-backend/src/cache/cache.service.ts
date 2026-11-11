import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { SettingsService } from 'src/settings/settings.service';

// Что можно сбросить. Сайт (Next.js) по этим названиям знает, какие страницы пересобрать: ws-f/app/api/revalidate.
export const CACHE_SCOPES: Record<string, { title: string; hint: string }> = {
  catalog: { title: 'Каталог', hint: 'Товары, разделы и подгруппы, фото, наличие' },
  prices: { title: 'Цены', hint: 'Цены, рассрочка, наценки, трейд-ин' },
  content: { title: 'Тексты и контент', hint: 'Тексты, контакты, доставка, FAQ, SEO, документы, блог' },
  banners: { title: 'Баннеры и главная', hint: 'Баннеры, акции, порядок блоков и карусель на главной' },
};

export type CacheReason = 'manual' | 'auto' | 'night';

// читаем при каждом обращении: .env подгружается после импорта модулей
const debounceMs = () => Number(process.env.CACHE_DEBOUNCE_MS) || 20_000; // пауза после последнего сохранения в админке
const nightHour = () => Number(process.env.CACHE_NIGHT_HOUR ?? 4); // по Москве

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private log = new Logger('Cache');
  private pending = new Set<string>();
  private timer: NodeJS.Timeout | null = null;
  private tick: NodeJS.Timeout | null = null;

  constructor(private settings: SettingsService) { }

  onModuleInit() {
    // ночная автоочистка раз в сутки: проверяем раз в минуту, чтобы пережить перезапуск сервера
    this.tick = setInterval(() => this.nightly().catch(() => { }), 60_000);
    this.tick.unref?.();
  }

  onModuleDestroy() {
    if (this.tick) clearInterval(this.tick);
    if (this.timer) clearTimeout(this.timer);
  }

  async status() {
    const s = (await this.settings.get('cache', {} as any)) || {};
    return {
      scopes: Object.entries(CACHE_SCOPES).map(([key, v]) => ({ key, ...v })),
      last: s.last || null,
      log: s.log || [],
      nightHour: nightHour(),
      debounceSec: Math.round(debounceMs() / 1000),
      cdn: this.cdnKind(),
    };
  }

  // сохранение в админке: чистим не на каждое изменение, а спустя паузу
  schedule(scopes: string[]) {
    for (const s of scopes) if (CACHE_SCOPES[s]) this.pending.add(s);
    if (!this.pending.size) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const list = [...this.pending];
      this.pending.clear();
      this.timer = null;
      this.clear(list, 'auto', 'автоматически после сохранения в админке').catch(() => { });
    }, debounceMs());
    this.timer.unref?.();
  }

  private cdnKind() {
    if (process.env.CF_ZONE_ID && process.env.CF_API_TOKEN) return 'cloudflare';
    if (process.env.CDN_PURGE_URL) return 'webhook';
    return null;
  }

  private async purgeCdn(): Promise<string | null> {
    const kind = this.cdnKind();
    if (!kind) return null;
    const res = kind === 'cloudflare'
      ? await fetch(`https://api.cloudflare.com/client/v4/zones/${process.env.CF_ZONE_ID}/purge_cache`, {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ purge_everything: true }), signal: AbortSignal.timeout(10_000),
      })
      : await fetch(process.env.CDN_PURGE_URL as string, { method: 'POST', signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`CDN ответил ${res.status}`);
    return kind;
  }

  // Сбросить кэш сайта. scopes пусто = всё.
  async clear(scopes: string[] | undefined, reason: CacheReason, by: string) {
    const list = scopes?.length ? scopes.filter(s => CACHE_SCOPES[s]) : Object.keys(CACHE_SCOPES);
    const site = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
    let ok = true;
    let error = '';
    try {
      const res = await fetch(`${site}/api/revalidate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': process.env.REVALIDATE_SECRET || '' },
        body: JSON.stringify({ scopes: list }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        const body = (await res.text().catch(() => '')).slice(0, 120);
        const hint = res.status === 503 ? ' (на сайте не задан REVALIDATE_SECRET)' : res.status === 401 ? ' (REVALIDATE_SECRET на сайте и на сервере разные)' : '';
        throw new Error(`сайт ответил ${res.status}${hint} ${body}`.trim());
      }
    } catch (e: any) {
      ok = false;
      error = `Сайт: ${e?.message || e}`;
    }
    let cdn: string | null = null;
    try { cdn = await this.purgeCdn(); } catch (e: any) { ok = false; error = [error, `CDN: ${e?.message || e}`].filter(Boolean).join('; '); }
    if (!ok) this.log.warn(error);

    const entry = { at: new Date().toISOString(), by, reason, scopes: list, ok, error, cdn };
    const prev = ((await this.settings.get('cache', {} as any)) || {}) as any;
    await this.settings.set('cache', { ...prev, last: entry, log: [entry, ...(prev.log || [])].slice(0, 20) }, by);
    return entry;
  }

  private async nightly() {
    const msk = new Date(Date.now() + 3 * 3600_000);
    if (msk.getUTCHours() !== nightHour()) return;
    const day = msk.toISOString().slice(0, 10);
    const prev = ((await this.settings.get('cache', {} as any)) || {}) as any;
    if (prev.nightDay === day) return;
    // день отмечаем до очистки: при ошибке не долбим сайт каждую минуту
    await this.settings.set('cache', { ...prev, nightDay: day }, 'system');
    await this.clear(undefined, 'night', 'ночная автоочистка');
  }
}
