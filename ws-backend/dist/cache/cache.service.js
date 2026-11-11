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
exports.CacheService = exports.CACHE_SCOPES = void 0;
const common_1 = require("@nestjs/common");
const settings_service_1 = require("../settings/settings.service");
exports.CACHE_SCOPES = {
    catalog: { title: 'Каталог', hint: 'Товары, разделы и подгруппы, фото, наличие' },
    prices: { title: 'Цены', hint: 'Цены, рассрочка, наценки, трейд-ин' },
    content: { title: 'Тексты и контент', hint: 'Тексты, контакты, доставка, FAQ, SEO, документы, блог' },
    banners: { title: 'Баннеры и главная', hint: 'Баннеры, акции, порядок блоков и карусель на главной' },
};
const debounceMs = () => Number(process.env.CACHE_DEBOUNCE_MS) || 20_000;
const nightHour = () => Number(process.env.CACHE_NIGHT_HOUR ?? 4);
let CacheService = class CacheService {
    constructor(settings) {
        this.settings = settings;
        this.log = new common_1.Logger('Cache');
        this.pending = new Set();
        this.timer = null;
        this.tick = null;
    }
    onModuleInit() {
        this.tick = setInterval(() => this.nightly().catch(() => { }), 60_000);
        this.tick.unref?.();
    }
    onModuleDestroy() {
        if (this.tick)
            clearInterval(this.tick);
        if (this.timer)
            clearTimeout(this.timer);
    }
    async status() {
        const s = (await this.settings.get('cache', {})) || {};
        return {
            scopes: Object.entries(exports.CACHE_SCOPES).map(([key, v]) => ({ key, ...v })),
            last: s.last || null,
            log: s.log || [],
            nightHour: nightHour(),
            debounceSec: Math.round(debounceMs() / 1000),
            cdn: this.cdnKind(),
        };
    }
    schedule(scopes) {
        for (const s of scopes)
            if (exports.CACHE_SCOPES[s])
                this.pending.add(s);
        if (!this.pending.size)
            return;
        if (this.timer)
            clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            const list = [...this.pending];
            this.pending.clear();
            this.timer = null;
            this.clear(list, 'auto', 'автоматически после сохранения в админке').catch(() => { });
        }, debounceMs());
        this.timer.unref?.();
    }
    cdnKind() {
        if (process.env.CF_ZONE_ID && process.env.CF_API_TOKEN)
            return 'cloudflare';
        if (process.env.CDN_PURGE_URL)
            return 'webhook';
        return null;
    }
    async purgeCdn() {
        const kind = this.cdnKind();
        if (!kind)
            return null;
        const res = kind === 'cloudflare'
            ? await fetch(`https://api.cloudflare.com/client/v4/zones/${process.env.CF_ZONE_ID}/purge_cache`, {
                method: 'POST', headers: { Authorization: `Bearer ${process.env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ purge_everything: true }), signal: AbortSignal.timeout(10_000),
            })
            : await fetch(process.env.CDN_PURGE_URL, { method: 'POST', signal: AbortSignal.timeout(10_000) });
        if (!res.ok)
            throw new Error(`CDN ответил ${res.status}`);
        return kind;
    }
    async clear(scopes, reason, by) {
        const list = scopes?.length ? scopes.filter(s => exports.CACHE_SCOPES[s]) : Object.keys(exports.CACHE_SCOPES);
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
            if (!res.ok)
                throw new Error(`сайт ответил ${res.status}`);
        }
        catch (e) {
            ok = false;
            error = `Сайт: ${e?.message || e}`;
        }
        let cdn = null;
        try {
            cdn = await this.purgeCdn();
        }
        catch (e) {
            ok = false;
            error = [error, `CDN: ${e?.message || e}`].filter(Boolean).join('; ');
        }
        if (!ok)
            this.log.warn(error);
        const entry = { at: new Date().toISOString(), by, reason, scopes: list, ok, error, cdn };
        const prev = ((await this.settings.get('cache', {})) || {});
        await this.settings.set('cache', { ...prev, last: entry, log: [entry, ...(prev.log || [])].slice(0, 20) }, by);
        return entry;
    }
    async nightly() {
        const msk = new Date(Date.now() + 3 * 3600_000);
        if (msk.getUTCHours() !== nightHour())
            return;
        const day = msk.toISOString().slice(0, 10);
        const prev = ((await this.settings.get('cache', {})) || {});
        if (prev.nightDay === day)
            return;
        await this.settings.set('cache', { ...prev, nightDay: day }, 'system');
        await this.clear(undefined, 'night', 'ночная автоочистка');
    }
};
exports.CacheService = CacheService;
exports.CacheService = CacheService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [settings_service_1.SettingsService])
], CacheService);
//# sourceMappingURL=cache.service.js.map