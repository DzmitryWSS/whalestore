import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { tap } from 'rxjs';
import { AuditService } from './audit.service';

const VERB: Record<string, string> = { POST: 'Создал', PUT: 'Изменил', PATCH: 'Изменил', DELETE: 'Удалил' };

// Пишет в журнал каждое успешное изменение (POST/PUT/PATCH/DELETE) в разделах с @Section
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private audit: AuditService, private reflector: Reflector) { }

  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (!VERB[req.method]) return next.handle();
    const sec = this.reflector.getAllAndOverride<{ key: string; title: string }>('admin:section', [ctx.getHandler(), ctx.getClass()]);
    const msg = this.reflector.get<string>('admin:audit', ctx.getHandler());
    return next.handle().pipe(
      tap(() => {
        if (!sec || !req.admin) return;
        this.audit.log(req.admin.name || req.admin.username, sec.title, msg || `${VERB[req.method]}: ${req.method} ${String(req.originalUrl).split('?')[0].replace(/^\/api/, '')}`);
      }),
    );
  }
}
