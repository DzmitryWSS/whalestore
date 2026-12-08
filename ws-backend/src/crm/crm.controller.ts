import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { CustomerNoteDto, LeadPatchDto, NoteDto, OrderPatchDto } from './crm.dto';
import { CrmService } from './crm.service';

const who = (req: any) => req.admin.name || req.admin.username;

@Controller('crm')
@UseGuards(StaffGuard)
@UseInterceptors(AuditInterceptor)
export class CrmController {
  constructor(private crm: CrmService) { }

  // ----- заявки -----
  @Get('leads') @Section('leads', 'Заявки')
  leads(@Query('status') status?: string, @Query('type') type?: string) { return this.crm.leads(status, type); }

  @Get('leads/:id') @Section('leads', 'Заявки')
  lead(@Param('id') id: string) { return this.crm.lead(id); }

  @Patch('leads/:id') @Section('leads', 'Заявки')
  patchLead(@Param('id') id: string, @Body() dto: LeadPatchDto, @Req() req: any) { return this.crm.patchLead(id, dto, who(req)); }

  @Post('leads/:id/notes') @Section('leads', 'Заявки')
  leadNote(@Param('id') id: string, @Body() dto: NoteDto, @Req() req: any) { return this.crm.addNote(id, dto.text, who(req)); }

  @Post('leads/:id/resend') @Section('leads', 'Заявки')
  resendLead(@Param('id') id: string) { return this.crm.resend(id).then(() => this.crm.lead(id)); }

  @Post('leads/:id/to-order') @Section('leads', 'Заявки')
  toOrder(@Param('id') id: string, @Req() req: any) { return this.crm.leadToOrder(id, who(req)); }

  // ----- заказы -----
  @Get('orders') @Section('orders', 'Заказы')
  orders(@Query('status') status?: string, @Query('pay') pay?: string) { return this.crm.orders(status, pay); }

  @Get('orders/:id') @Section('orders', 'Заказы')
  order(@Param('id') id: string) { return this.crm.order(id); }

  @Post('orders/:id/resend') @Section('orders', 'Заказы')
  resendOrder(@Param('id') id: string) { return this.crm.order(id).then(() => this.crm.resend(id)).then(() => this.crm.order(id)); }

  @Patch('orders/:id') @Section('orders', 'Заказы')
  patchOrder(@Param('id') id: string, @Body() dto: OrderPatchDto, @Req() req: any) { return this.crm.patchOrder(id, dto, who(req)); }

  @Post('orders/:id/notes') @Section('orders', 'Заказы')
  orderNote(@Param('id') id: string, @Body() dto: NoteDto, @Req() req: any) { return this.crm.addNote(id, dto.text, who(req)).then(() => this.crm.order(id)); }

  // ----- клиенты -----
  @Get('customers') @Section('customers', 'Клиенты')
  customers(@Query('q') q?: string) { return this.crm.customers(q || ''); }

  @Get('customers/:phone') @Section('customers', 'Клиенты')
  customer(@Param('phone') phone: string) { return this.crm.customer(phone); }

  @Patch('customers/:phone/note') @Section('customers', 'Клиенты')
  note(@Param('phone') phone: string, @Body() dto: CustomerNoteDto) { return this.crm.setNote(phone, dto); }

  // ----- обзор и отчёты -----
  @Get('dashboard') @Section('dash', 'Обзор')
  dashboard() { return this.crm.dashboard(); }

  @Get('reports') @Section('reports', 'Отчёты')
  reports(@Query('days') days?: string) { return this.crm.reports(+days || 30); }
}
