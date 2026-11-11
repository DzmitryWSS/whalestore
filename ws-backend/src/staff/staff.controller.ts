import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Query, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import * as argon2 from 'argon2';
import { IsBoolean, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PrismaService } from 'src/prisma.service';
import { AuditInterceptor } from './audit.interceptor';
import { AuditService } from './audit.service';
import { Section } from './staff.decorators';
import { StaffGuard } from './staff.guard';
import { ROLE_SECTIONS } from './sections';

class CreateStaffDto {
  @IsString() @MaxLength(80) name: string;
  @IsString() @MinLength(3) @MaxLength(80) username: string;
  @IsString() @MinLength(6) @MaxLength(100) password: string;
  @IsIn(['OWNER', 'MANAGER', 'CONTENT']) role: 'OWNER' | 'MANAGER' | 'CONTENT';
}

class UpdateStaffDto {
  @IsOptional() @IsString() @MaxLength(80) name?: string;
  @IsOptional() @IsIn(['OWNER', 'MANAGER', 'CONTENT']) role?: 'OWNER' | 'MANAGER' | 'CONTENT';
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @IsString() @MinLength(6) @MaxLength(100) password?: string;
}

const safe = (a: any) => ({ id: a.id, name: a.name || a.username, username: a.username, role: a.role, active: a.active, createdAt: a.createdAt });
const PWD_SALT = 'dsjkh82&(78'; // как в AuthService

@Controller()
@UseGuards(StaffGuard)
@UseInterceptors(AuditInterceptor)
export class StaffController {
  constructor(private prisma: PrismaService, private audit: AuditService) { }

  // кто я и какие разделы мне доступны (для меню админки)
  @Get('staff/me')
  me(@Req() req: any) {
    const a = req.admin;
    return { ...safe(a), sections: a.role === 'OWNER' ? '*' : ROLE_SECTIONS[a.role] || [] };
  }

  // имена активных сотрудников — для выбора ответственного
  @Get('staff/names')
  async names() {
    return (await this.prisma.admin.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } })).map(a => a.name || a.username);
  }

  @Get('staff')
  @Section('users', 'Сотрудники и роли')
  async list() {
    return (await this.prisma.admin.findMany({ orderBy: { createdAt: 'asc' } })).map(safe);
  }

  @Post('staff')
  @Section('users', 'Сотрудники и роли')
  async create(@Body() dto: CreateStaffDto) {
    if (await this.prisma.admin.findUnique({ where: { username: dto.username } })) throw new BadRequestException('Такой логин уже есть');
    const a = await this.prisma.admin.create({ data: { name: dto.name, username: dto.username, role: dto.role, password: await argon2.hash(dto.password + PWD_SALT) } });
    return safe(a);
  }

  @Patch('staff/:id')
  @Section('users', 'Сотрудники и роли')
  async update(@Param('id') id: string, @Body() dto: UpdateStaffDto, @Req() req: any) {
    const cur = await this.prisma.admin.findUnique({ where: { id } });
    if (!cur) throw new NotFoundException();
    // нельзя оставить сайт без владельца
    if (cur.role === 'OWNER' && (dto.role && dto.role !== 'OWNER' || dto.active === false)) {
      const owners = await this.prisma.admin.count({ where: { role: 'OWNER', active: true } });
      if (owners <= 1) throw new BadRequestException('Нужен хотя бы один активный владелец');
    }
    const data: any = { name: dto.name, role: dto.role, active: dto.active };
    if (dto.password) data.password = await argon2.hash(dto.password + PWD_SALT);
    return safe(await this.prisma.admin.update({ where: { id }, data }));
  }

  @Delete('staff/:id')
  @Section('users', 'Сотрудники и роли')
  async remove(@Param('id') id: string, @Req() req: any) {
    const cur = await this.prisma.admin.findUnique({ where: { id } });
    if (!cur) throw new NotFoundException();
    if (cur.id === req.admin.id) throw new BadRequestException('Себя удалить нельзя');
    if (cur.role === 'OWNER' && (await this.prisma.admin.count({ where: { role: 'OWNER', active: true } })) <= 1) throw new BadRequestException('Нужен хотя бы один владелец');
    await this.prisma.admin.delete({ where: { id } });
    return { ok: true };
  }

  @Get('audit')
  @Section('audit', 'Журнал изменений')
  journal(@Query('q') q?: string, @Query('limit') limit?: string) {
    return this.audit.list(q || '', +limit || 200);
  }
}
