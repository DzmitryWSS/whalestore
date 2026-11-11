import { Body, Controller, Get, Post, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Audit, Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { CacheService } from './cache.service';

@Controller('cache')
@UseGuards(StaffGuard)
@UseInterceptors(AuditInterceptor)
@Section('cache', 'Кэш сайта')
export class CacheController {
  constructor(private cache: CacheService) { }

  @Get()
  status() { return this.cache.status(); }

  @Post('clear') @Audit('Очистил кэш сайта')
  clear(@Body() body: { scopes?: string[] }, @Req() req: any) {
    return this.cache.clear(Array.isArray(body?.scopes) ? body.scopes : undefined, 'manual', req.admin.name || req.admin.username);
  }
}
