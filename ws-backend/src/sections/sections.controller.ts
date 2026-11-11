import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Audit, Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { SectionsService } from './sections.service';

// для сайта: видимые разделы с подгруппами и таблица переадресаций 301
@Controller('sections')
export class SectionsPublicController {
  constructor(private sections: SectionsService) { }

  @Get('public')
  tree() { return this.sections.publicTree(); }

  @Get('redirects')
  redirects() { return this.sections.redirects(); }
}

// выбор подгруппы в карточке товара: доступен всем, кто правит товары
@Controller('sections')
export class SectionsOptionsController {
  constructor(private sections: SectionsService) { }

  @Get('options') @UseGuards(StaffGuard) @Section('goods', 'Товары')
  options() { return this.sections.subgroupOptions(); }
}

// для админки («Разделы и подгруппы»)
@Controller('sections/admin')
@UseGuards(StaffGuard)
@UseInterceptors(AuditInterceptor)
@Section('sections', 'Разделы и подгруппы')
export class SectionsAdminController {
  constructor(private sections: SectionsService) { }

  @Get()
  tree() { return this.sections.adminTree(); }

  @Post('categories') @Audit('Добавил раздел')
  createCategory(@Body() body: any) { return this.sections.createCategory(body); }

  @Put('categories/order') @Audit('Изменил порядок разделов')
  orderCategories(@Body() body: { ids: number[] }) { return this.sections.orderCategories((body?.ids || []).map(Number)); }

  @Patch('categories/:id') @Audit('Изменил раздел')
  updateCategory(@Param('id', ParseIntPipe) id: number, @Body() body: any) { return this.sections.updateCategory(id, body); }

  @Delete('categories/:id') @Audit('Удалил раздел')
  removeCategory(@Param('id', ParseIntPipe) id: number) { return this.sections.removeCategory(id); }

  @Post('categories/:id/subgroups') @Audit('Добавил подгруппу')
  createSubgroup(@Param('id', ParseIntPipe) id: number, @Body() body: any) { return this.sections.createSubgroup(id, body); }

  @Put('categories/:id/subgroups/order') @Audit('Изменил порядок подгрупп')
  orderSubgroups(@Param('id', ParseIntPipe) id: number, @Body() body: { ids: number[] }) { return this.sections.orderSubgroups(id, (body?.ids || []).map(Number)); }

  @Post('categories/:id/autofill') @Audit('Разложил товары по подгруппам')
  autofill(@Param('id', ParseIntPipe) id: number) { return this.sections.autofill(id); }

  @Patch('subgroups/:id') @Audit('Изменил подгруппу')
  updateSubgroup(@Param('id', ParseIntPipe) id: number, @Body() body: any) { return this.sections.updateSubgroup(id, body); }

  @Delete('subgroups/:id') @Audit('Удалил подгруппу')
  removeSubgroup(@Param('id', ParseIntPipe) id: number) { return this.sections.removeSubgroup(id); }
}
