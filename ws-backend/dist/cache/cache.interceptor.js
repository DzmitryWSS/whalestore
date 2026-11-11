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
exports.CacheBustInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const cache_service_1 = require("./cache.service");
const RULES = [
    [/^\/settings\/(price|tradein)\b/, ['prices']],
    [/^\/settings\/home\b/, ['banners']],
    [/^\/settings\/(content|so|delivery|faq|bot|seo|legal|repair|svc)\b/, ['content']],
    [/^\/(pricing|pricelist)\b/, ['prices', 'catalog']],
    [/^\/(product|used|filtr)\b/, ['catalog', 'prices']],
    [/^\/(category|sections|brand|memory|color|condition|product-model|simtype)\b/, ['catalog']],
    [/^\/(banner|info)\b/, ['banners']],
    [/^\/(blog|blog-category|blog-steps)\b/, ['content']],
];
let CacheBustInterceptor = class CacheBustInterceptor {
    constructor(cache) {
        this.cache = cache;
    }
    intercept(ctx, next) {
        const req = ctx.switchToHttp().getRequest();
        if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req?.method))
            return next.handle();
        const path = String(req.originalUrl || req.url || '').split('?')[0].replace(/^\/api(?=\/)/, '');
        const hit = RULES.find(([re]) => re.test(path));
        if (!hit)
            return next.handle();
        return next.handle().pipe((0, rxjs_1.tap)(() => this.cache.schedule(hit[1])));
    }
};
exports.CacheBustInterceptor = CacheBustInterceptor;
exports.CacheBustInterceptor = CacheBustInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [cache_service_1.CacheService])
], CacheBustInterceptor);
//# sourceMappingURL=cache.interceptor.js.map