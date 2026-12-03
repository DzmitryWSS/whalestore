import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { verifyAdminToken } from 'src/auth/admin-token';
import { PrismaService } from 'src/prisma.service';
import { canAccess } from './sections';
import { BOT_ADMIN, BOT_SECTION, botKeyMatches } from './bot-key';

// Любой сотрудник админки (токен из /auth/login-admin). Если у маршрута есть @Section — ещё и проверка роли.
@Injectable()
export class StaffGuard implements CanActivate {
  constructor(private jwt: JwtService, private prisma: PrismaService, private reflector: Reflector) { }

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    // постоянный ключ бота прайсов: только маршруты раздела «tg», в журнале — «Бот прайсов»
    const botKey = req.headers['x-bot-key'];
    if (botKey !== undefined) {
      const sec = this.reflector.getAllAndOverride<{ key: string }>('admin:section', [ctx.getHandler(), ctx.getClass()]);
      if (!botKeyMatches(botKey)) throw new UnauthorizedException('Неверный ключ бота');
      if (sec?.key !== BOT_SECTION) throw new ForbiddenException('Нет доступа к этому разделу');
      req.admin = BOT_ADMIN;
      return true;
    }
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException();
    let payload: any;
    try {
      payload = await verifyAdminToken(this.jwt, token);
    } catch {
      throw new UnauthorizedException('Сессия истекла');
    }
    const admin = payload?.username ? await this.prisma.admin.findUnique({ where: { username: payload.username } }) : null;
    if (!admin || !admin.active) throw new UnauthorizedException();

    const sec = this.reflector.getAllAndOverride<{ key: string }>('admin:section', [ctx.getHandler(), ctx.getClass()]);
    if (!canAccess(admin.role, sec?.key)) throw new ForbiddenException('Нет доступа к этому разделу');
    req.admin = admin;
    return true;
  }
}
