import { BadRequestException, Body, Controller, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { IsIn, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';
import { PrismaService } from 'src/prisma.service';
import { SettingsService } from 'src/settings/settings.service';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Audit, Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';

class BulkPriceDto {
  @IsOptional() @IsString() category?: string;   // slug категории, пусто — все
  @IsOptional() @IsInt() brandId?: number;       // пусто — любой бренд
  @IsNumber() value: number;                     // +2 / -500
  @IsIn(['pct', 'rub']) unit: 'pct' | 'rub';
  @IsOptional() preview?: boolean;               // только посчитать
}

// «Изменить цены группой» (раздел «Цены и оплата»)
@Controller('pricing')
@UseGuards(StaffGuard)
@UseInterceptors(AuditInterceptor)
export class PricingController {
  constructor(private prisma: PrismaService, private settings: SettingsService) { }

  @Post('bulk')
  @Section('price', 'Цены и оплата')
  @Audit('Групповое изменение цен')
  async bulk(@Body() dto: BulkPriceDto) {
    if (!dto.value) throw new BadRequestException('Укажите изменение');
    const round = Number((await this.settings.get<any>('price'))?.round) || 10;
    const where: any = { price: { gt: 0 } };
    if (dto.category || dto.brandId) where.product = { ...(dto.category ? { category: { slug: dto.category } } : {}), ...(dto.brandId ? { brandId: dto.brandId } : {}) };
    const variants = await this.prisma.productVariant.findMany({ where, include: { simTypes: true } });
    const next = (p: number) => Math.max(0, Math.round((dto.unit === 'pct' ? p * (1 + dto.value / 100) : p + dto.value) / round) * round);

    const sample = variants.slice(0, 5).map(v => ({ id: v.id, from: v.price, to: next(v.price) }));
    if (dto.preview) return { count: variants.length, sample };

    await this.prisma.$transaction(async (tx) => {
      for (const v of variants) {
        await tx.productVariant.update({ where: { id: v.id }, data: { price: next(v.price) } });
        for (const s of v.simTypes) if (s.price && s.price > 0) await tx.productVariantSimType.update({ where: { id: s.id }, data: { price: next(s.price) } });
      }
    }, { timeout: 120_000 });
    return { count: variants.length, sample };
  }
}
