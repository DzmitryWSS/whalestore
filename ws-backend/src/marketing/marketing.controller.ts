import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { CampaignDto, PromoCheckDto, PromoDto, PromoPatchDto } from './marketing.dto';
import { MarketingService } from './marketing.service';
import { RateLimit, RateLimitGuard } from 'src/common/rate-limit';

@Controller('promo')
export class PromoController {
  constructor(private m: MarketingService) { }

  // публично: корзина проверяет код. Перебор кодов: ограничение по адресу
  @Post('check')
  @HttpCode(200)
  @UseGuards(RateLimitGuard)
  @RateLimit({ name: 'promo-check-ip', limit: 30, windowSec: 60, by: 'ip' })
  check(@Body() dto: PromoCheckDto) {
    return this.m.checkPromo(dto.code, dto.sum);
  }

  @Get() @UseGuards(StaffGuard) @Section('promos', 'Промокоды')
  list() { return this.m.promos(); }

  @Post() @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('promos', 'Промокоды')
  create(@Body() dto: PromoDto) { return this.m.createPromo(dto); }

  @Patch(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('promos', 'Промокоды')
  update(@Param('id') id: string, @Body() dto: PromoPatchDto) { return this.m.updatePromo(id, dto); }

  @Delete(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('promos', 'Промокоды')
  remove(@Param('id') id: string) { return this.m.removePromo(id); }
}

@Controller('campaign')
export class CampaignController {
  constructor(private m: MarketingService) { }

  // публично: HERO — плашка на главной, PROMO — страница «Акции»
  @Get('active')
  active(@Query('place') place?: string) { return this.m.activeCampaigns(place); }

  @Get() @UseGuards(StaffGuard) @Section('banners', 'Акции и баннеры')
  list() { return this.m.campaigns(); }

  @Post() @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('banners', 'Акции и баннеры')
  create(@Body() dto: CampaignDto) { return this.m.createCampaign(dto); }

  @Patch(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('banners', 'Акции и баннеры')
  update(@Param('id') id: string, @Body() dto: Partial<CampaignDto>) { return this.m.updateCampaign(id, dto); }

  @Delete(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('banners', 'Акции и баннеры')
  remove(@Param('id') id: string) { return this.m.removeCampaign(id); }
}
