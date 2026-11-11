import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) { }

  async log(user: string, section: string, message: string) {
    try {
      await this.prisma.auditLog.create({ data: { user, section, message: message.slice(0, 500) } });
    } catch { /* журнал не должен ломать запрос */ }
  }

  list(q = '', take = 200) {
    return this.prisma.auditLog.findMany({
      where: q ? { OR: [{ user: { contains: q, mode: 'insensitive' } }, { section: { contains: q, mode: 'insensitive' } }, { message: { contains: q, mode: 'insensitive' } }] } : {},
      orderBy: { createdAt: 'desc' },
      take: Math.min(take, 500),
    });
  }
}
