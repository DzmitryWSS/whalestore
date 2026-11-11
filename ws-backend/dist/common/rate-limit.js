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
exports.RateLimitGuard = exports.RateLimit = exports.resetRateLimits = exports.rateHit = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const client_ip_1 = require("./client-ip");
const phone_1 = require("./phone");
const buckets = new Map();
const rateHit = (key, limit, windowMs, now = Date.now()) => {
    const list = (buckets.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= limit) {
        buckets.set(key, list);
        return { ok: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - list[0])) / 1000)) };
    }
    list.push(now);
    buckets.set(key, list);
    if (buckets.size > 50000)
        for (const [k, v] of buckets)
            if (!v.length || now - v[v.length - 1] > 3600_000)
                buckets.delete(k);
    return { ok: true, retryAfter: 0 };
};
exports.rateHit = rateHit;
const resetRateLimits = () => buckets.clear();
exports.resetRateLimits = resetRateLimits;
const KEY = 'rate:rules';
const RateLimit = (...rules) => (0, common_1.SetMetadata)(KEY, rules);
exports.RateLimit = RateLimit;
const bodyKey = (v) => String(v ?? '').toLowerCase().replace(/\s+/g, '').slice(0, 100);
let RateLimitGuard = class RateLimitGuard {
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(ctx) {
        const rules = this.reflector.getAllAndOverride(KEY, [ctx.getHandler(), ctx.getClass()]) || [];
        const req = ctx.switchToHttp().getRequest();
        for (const r of rules) {
            let id;
            if (r.by === 'ip')
                id = (0, client_ip_1.clientIp)(req);
            else {
                id = bodyKey(req.body?.[r.by.body]);
                if (r.by.body === 'phone')
                    id = (0, phone_1.normPhone)(id);
                if (!id)
                    continue;
            }
            const res = (0, exports.rateHit)(`${r.name}:${id}`, r.limit, r.windowSec * 1000);
            if (!res.ok) {
                ctx.switchToHttp().getResponse()?.setHeader?.('Retry-After', String(res.retryAfter));
                throw new common_1.HttpException('Слишком много попыток, попробуйте позже', common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
        }
        return true;
    }
};
exports.RateLimitGuard = RateLimitGuard;
exports.RateLimitGuard = RateLimitGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], RateLimitGuard);
//# sourceMappingURL=rate-limit.js.map