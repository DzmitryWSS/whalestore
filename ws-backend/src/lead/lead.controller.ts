import { BadRequestException, Body, Controller, Get, Headers, HttpCode, Param, Patch, Post, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AdminGuard } from 'src/auth/admin.guard';
import { ChatMessageDto, CreateLeadDto, UpdateLeadStatusDto } from './dto/create-lead.dto';
import { LeadService } from './lead.service';
import { clientIp } from 'src/common/client-ip';
import { safeEqual } from 'src/common/safe-equal';

@Controller('lead')
export class LeadController {
  constructor(private readonly leads: LeadService) { }

  // публично: все формы сайта
  @Post()
  create(@Body() dto: CreateLeadDto, @Req() req: any) {
    // 152-ФЗ: an order or a request leaves the visitor's personal data with us only with his consent (chat messages have their own route)
    if (dto.consent !== true) throw new BadRequestException('Необходимо согласие на обработку персональных данных');
    const ip = clientIp(req);
    return this.leads.create(dto, ip);
  }

  // публично: сообщения чата-консультанта
  @Post('chat')
  @HttpCode(200)
  chat(@Body() dto: ChatMessageDto, @Req() req: any) {
    const ip = clientIp(req);
    return this.leads.chat(dto, ip);
  }

  // Telegram webhook (кнопка «Взял в работу»). Telegram proves who it is with the secret_token it was given at setWebHook
  // time: no secret configured = the endpoint is closed (it used to accept everybody), a wrong or missing header is refused.
  @Post('tg-webhook')
  @HttpCode(200)
  async webhook(@Body() update: any, @Headers('x-telegram-bot-api-secret-token') secret?: string) {
    const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (!expected || !safeEqual(secret, expected)) throw new UnauthorizedException();
    if (update?.callback_query) await this.leads.handleCallback(update.callback_query);
    return { ok: true };
  }

  @Get()
  @UseGuards(AdminGuard)
  findAll(@Query('page') page = '1', @Query('limit') limit = '30', @Query('type') type?: string, @Query('status') status?: string) {
    return this.leads.findAll(Math.max(+page || 1, 1), Math.min(Math.max(+limit || 30, 1), 100), type, status);
  }

  @Get(':id')
  @UseGuards(AdminGuard)
  findOne(@Param('id') id: string) {
    return this.leads.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(AdminGuard)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateLeadStatusDto) {
    return this.leads.updateStatus(id, dto);
  }

  @Post(':id/resend')
  @UseGuards(AdminGuard)
  resend(@Param('id') id: string) {
    return this.leads.resend(id);
  }
}
