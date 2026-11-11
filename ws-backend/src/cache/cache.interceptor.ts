import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { tap } from 'rxjs';
import { CacheService } from './cache.service';

// Какие изменения в админке какой кэш сбрасывают (по адресу запроса, без /api)
const RULES: [RegExp, string[]][] = [
  [/^\/settings\/(price|tradein)\b/, ['prices']],
  [/^\/settings\/home\b/, ['banners']],
  [/^\/settings\/(content|so|delivery|faq|bot|seo|legal|repair|svc)\b/, ['content']],
  [/^\/(pricing|pricelist)\b/, ['prices', 'catalog']],
  [/^\/(product|used|filtr)\b/, ['catalog', 'prices']],
  [/^\/(category|sections|brand|memory|color|condition|product-model|simtype)\b/, ['catalog']],
  [/^\/(banner|info)\b/, ['banners']],
  [/^\/(blog|blog-category|blog-steps)\b/, ['content']],
];

// Любое успешное сохранение в админке (POST/PUT/PATCH/DELETE) ставит нужный кэш в очередь на сброс — с паузой, а не на каждый символ
@Injectable()
export class CacheBustInterceptor implements NestInterceptor {
  constructor(private cache: CacheService) { }

  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req?.method)) return next.handle();
    const path = String(req.originalUrl || req.url || '').split('?')[0].replace(/^\/api(?=\/)/, '');
    const hit = RULES.find(([re]) => re.test(path));
    if (!hit) return next.handle();
    return next.handle().pipe(tap(() => this.cache.schedule(hit[1])));
  }
}
