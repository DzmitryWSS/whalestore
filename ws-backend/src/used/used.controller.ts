import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { UsedDto, UsedPatchDto } from './used.dto';

@Controller('used')
export class UsedController {
  constructor(private prisma: PrismaService) { }

  // сайт: Б/У в наличии
  @Get()
  list() {
    return this.prisma.usedDevice.findMany({
      where: { inStock: true },
      orderBy: [{ sort: 'asc' }, { createdAt: 'desc' }],
      select: { id: true, name: true, memory: true, color: true, hex: true, price: true, condition: true, battery: true, kit: true, warranty: true, note: true, photos: true }, // без IMEI, закупки и т.п.
    });
  }

  @Get('admin/all') @UseGuards(StaffGuard) @Section('used', 'Б/У техника')
  all() {
    return this.prisma.usedDevice.findMany({ orderBy: [{ sort: 'asc' }, { createdAt: 'desc' }] });
  }

  @Post() @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('used', 'Б/У техника')
  create(@Body() dto: UsedDto) {
    return this.prisma.usedDevice.create({ data: { ...dto, photos: (dto.photos || []) as any } });
  }

  @Patch(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('used', 'Б/У техника')
  update(@Param('id') id: string, @Body() dto: UsedPatchDto) {
    return this.prisma.usedDevice.update({ where: { id }, data: { ...dto, photos: dto.photos as any } });
  }

  @Delete(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('used', 'Б/У техника')
  remove(@Param('id') id: string) {
    return this.prisma.usedDevice.delete({ where: { id } }).then(() => ({ ok: true }));
  }
}
