import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { clientIp } from './client-ip';
import { normPhone } from './phone';

// Sliding-window limiter kept in memory: one counter set per Node process (pm2 in fork mode = one process; in cluster mode every
// worker counts on its own, so the effective limit is up to workers × limit).
const buckets = new Map<string, number[]>();

export const rateHit = (key: string, limit: number, windowMs: number, now = Date.now()) => {
  const list = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    buckets.set(key, list);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - list[0])) / 1000)) };
  }
  list.push(now);
  buckets.set(key, list);
  if (buckets.size > 50000) for (const [k, v] of buckets) if (!v.length || now - v[v.length - 1] > 3600_000) buckets.delete(k);
  return { ok: true, retryAfter: 0 };
};
export const resetRateLimits = () => buckets.clear(); // tests

// One rule = one counter. `by: 'ip'` counts per visitor address; `by: { body: 'phone' }` counts per value of that request-body field
// (phone, e-mail, login …), so rotating addresses does not help against guessing for one account.
export type RateRule = { name: string; limit: number; windowSec: number; by: 'ip' | { body: string } };

const KEY = 'rate:rules';
export const RateLimit = (...rules: RateRule[]) => SetMetadata(KEY, rules);

const bodyKey = (v: unknown) => String(v ?? '').toLowerCase().replace(/\s+/g, '').slice(0, 100);

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(ctx: ExecutionContext) {
    const rules = this.reflector.getAllAndOverride<RateRule[]>(KEY, [ctx.getHandler(), ctx.getClass()]) || [];
    const req = ctx.switchToHttp().getRequest();
    for (const r of rules) {
      let id: string;
      if (r.by === 'ip') id = clientIp(req);
      else {
        id = bodyKey(req.body?.[r.by.body]);
        if (r.by.body === 'phone') id = normPhone(id); // 8 999…, +7 999… and 999… are one counter
        if (!id) continue; // field missing: the request will fail validation anyway, the IP rules still apply
      }
      const res = rateHit(`${r.name}:${id}`, r.limit, r.windowSec * 1000);
      if (!res.ok) {
        ctx.switchToHttp().getResponse()?.setHeader?.('Retry-After', String(res.retryAfter));
        throw new HttpException('Слишком много попыток, попробуйте позже', HttpStatus.TOO_MANY_REQUESTS);
      }
    }
    return true;
  }
}
