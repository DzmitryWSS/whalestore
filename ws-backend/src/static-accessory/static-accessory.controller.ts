import { Body, ConflictException, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma.service';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { StaticAccessoryDto, StaticAccessoryPatchDto } from './static-accessory.dto';

// Готовые аксессуары сайта (модель StaticAccessory). Сайт читает список без входа, правит их админка («Аксессуары»).
@Controller('static-accessory')
export class StaticAccessoryController {
  constructor(private prisma: PrismaService) { }

  // сайт: только включённые
  @Get()
  list() {
    return this.prisma.staticAccessory.findMany({ where: { isActive: true }, orderBy: [{ sort: 'asc' }, { id: 'asc' }] });
  }

  @Get('admin/all') @UseGuards(StaffGuard) @Section('acc', 'Аксессуары')
  all() {
    return this.prisma.staticAccessory.findMany({ orderBy: [{ sort: 'asc' }, { id: 'asc' }] });
  }

  @Post() @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('acc', 'Аксессуары')
  async create(@Body() dto: StaticAccessoryDto) {
    try {
      return await this.prisma.staticAccessory.create({ data: { ...dto, fits: dto.fits || [], photos: (dto.photos || []) as any } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new ConflictException('Аксессуар с таким адресом уже есть');
      throw e;
    }
  }

  // адрес (slug) не меняется: он лежит в корзинах и заказах
  @Patch(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('acc', 'Аксессуары')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: StaticAccessoryPatchDto) {
    try {
      return await this.prisma.staticAccessory.update({ where: { id }, data: { ...dto, photos: dto.photos as any } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') throw new NotFoundException();
      throw e;
    }
  }

  @Delete(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('acc', 'Аксессуары')
  async remove(@Param('id', ParseIntPipe) id: number) {
    try {
      await this.prisma.staticAccessory.delete({ where: { id } });
      return { ok: true };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') throw new NotFoundException();
      throw e;
    }
  }
}
