import { BadRequestException, HttpException, HttpStatus, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { ChatMessageDto, CreateLeadDto, UpdateLeadStatusDto } from './dto/create-lead.dto';
import { LeadTelegramService, esc } from './lead-telegram.service';
import { MarketingService } from 'src/marketing/marketing.service';
import { SettingsService } from 'src/settings/settings.service';
import { coversGoods, expectedGoods, payConfig, payKey, priceLine, PricedLine } from './order-check';

@Injectable()
export class LeadService {
  private readonly logger = new Logger(LeadService.name);
  private hits = new Map<string, number[]>();

  constructor(private prisma: PrismaService, private tg: LeadTelegramService, private settings: SettingsService, private marketing: MarketingService) { }

  // не больше 8 заявок в минуту с одного IP
  private limit(ip: string, max = 8) {
    const now = Date.now();
    const list = (this.hits.get(ip) || []).filter(t => now - t < 60_000);
    if (list.length >= max) throw new HttpException('Слишком много заявок, попробуйте через минуту', HttpStatus.TOO_MANY_REQUESTS);
    list.push(now);
    this.hits.set(ip, list);
  }

  // 1) сохраняем в базу  2) отправляем в Telegram. Сбой Telegram не ломает приём заявки.
  async create(dto: CreateLeadDto, ip: string) {
    if (dto.website) return { ok: true }; // бот заполнил honeypot — молча игнорируем
    this.limit(ip);

    const isOrder = dto.type === 'ORDER';

    // сумму заказа проверяем по ценам из базы: до списания промокода
    const payload: any = { ...((dto.payload as any) || {}) };
    const goods = isOrder ? await this.verifyOrderTotal(dto, payload) : null;

    // промокод: проверяем и списываем до создания заявки
    if (isOrder && dto.promoCode) {
      const r: any = await this.marketing.redeemPromo(dto.promoCode, goods ?? (dto.totalSum || 0));
      if (r.ok) payload.promo = { code: r.code, discount: r.discount };
    }

    const lead = await this.prisma.lead.create({
      data: {
        type: dto.type as any,
        name: dto.name || null,
        phone: dto.phone || null,
        email: dto.email || null,
        source: dto.source || null,
        consent: !!dto.consent,
        totalSum: dto.totalSum ?? null,
        rows: dto.rows as any,
        payload: payload as any,
        ip,
      },
    });

    await this.dispatch(lead.id);
    const fresh = await this.prisma.lead.findUnique({ where: { id: lead.id }, select: { id: true, number: true, tgStatus: true } });
    return { ok: true, id: lead.id, number: fresh ? `WS-${1000 + fresh.number}` : undefined, telegram: fresh?.tgStatus };
  }

  // Заказ с сайта: товары пересчитываются по ценам из базы с наценкой выбранного способа оплаты (payload.payment.method).
  // Клиент не может заплатить меньше: оплачено + промокод должны покрывать стоимость товаров.
  // Услуги и доставка только увеличивают сумму, поэтому на проверку не влияют. Возвращает стоимость товаров или null,
  // если в заказе нет товаров (проверять нечего).
  private async verifyOrderTotal(dto: CreateLeadDto, payload: any): Promise<number | null> {
    const products: any[] = Array.isArray(payload.products) ? payload.products : [];
    if (!products.length) return null;
    const ids = [...new Set(products.map(p => String(p?.selectedVariant?.id ?? '')).filter(Boolean))];
    const rows = ids.length
      ? await this.prisma.productVariant.findMany({ where: { id: { in: ids } }, select: { id: true, productId: true, price: true, simTypes: { select: { id: true, price: true } } } })
      : [];
    const variants = new Map(rows.map(r => [r.id, r]));
    let lines: PricedLine[];
    try {
      lines = products.map(p => priceLine(p, variants));
    } catch {
      throw new BadRequestException('Некорректный состав заказа');
    }
    const cfg = payConfig(await this.settings.get('price', null));
    const goods = expectedGoods(lines, payKey(payload, cfg), cfg);

    let reductions = 0;
    if (dto.promoCode) {
      const r: any = await this.marketing.checkPromo(dto.promoCode, goods);
      if (r.ok) reductions += r.discount;
    }
    if (!coversGoods(dto.totalSum || 0, reductions, goods)) {
      this.logger.warn(`Order total mismatch: paid ${dto.totalSum} + reductions ${reductions} < goods ${goods}`);
      throw new BadRequestException(`Цены изменились. Актуальная стоимость товаров — ${goods.toLocaleString('ru-RU')} ₽. Обновите корзину и повторите заказ.`);
    }
    payload.verifiedGoods = goods; // для менеджера: стоимость товаров, пересчитанная сервером
    return goods;
  }

  // the group the leads are posted to: TELEGRAM_CHAT_ID, or the chat set in the admin («Заявки в Telegram»)
  private async fromManagersChat(cb: any) {
    const chat = cb?.message?.chat?.id;
    if (chat === undefined || chat === null) return false;
    const n: any = (await this.settings.get('notify')) || {};
    const custom: any = n;
    return [process.env.TELEGRAM_CHAT_ID, custom.chat].filter(Boolean).map(String).includes(String(chat));
  }

  // Чат-консультант: каждое сообщение посетителя и автоответ бота уходят в группу.
  // Первое сообщение создаёт заявку (CHAT) и пост в группе, остальные — ответами в его ветке.
  // Личного кабинета нет: всё, что мы знаем о посетителе, он сам оставил в чате, остальное — со страницы (страница, корзина, откуда пришёл).
  async chat(dto: ChatMessageDto, ip: string) {
    this.limit(`chat:${ip}`, 60);
    // 152-ФЗ: контакт принимаем только с согласием на обработку данных
    if (dto.contact && dto.consent !== true) throw new BadRequestException('Нужно согласие на обработку персональных данных');
    const entry = { role: dto.role, text: dto.text, at: new Date().toISOString() };
    const name = dto.name?.trim() || '';
    const visitor = this.visitorRows(dto);

    let lead = await this.prisma.lead.findUnique({ where: { chatSession: dto.session } });
    if (!lead) {
      const rows = [
        ...(name ? [{ k: 'Имя', v: name }] : []),
        ...(dto.contact ? [{ k: 'Контакт', v: dto.contact }] : []),
        ...visitor,
        { k: dto.role === 'user' ? 'Сообщение' : 'Ответ бота', v: dto.text },
        ...(dto.escalate ? [{ k: 'Статус', v: '❗ Бот не знает ответа — нужен менеджер' }] : []),
      ];
      try {
        lead = await this.prisma.lead.create({
          data: {
            type: 'CHAT', name: name || null, phone: this.phoneOf(dto.contact), source: dto.page || null, consent: dto.consent === true,
            chatSession: dto.session, rows: rows as any, payload: { messages: [entry] } as any, ip,
          },
        });
        await this.dispatch(lead.id);
        return { ok: true };
      } catch (e: any) {
        // two first messages of one session raced (visitor text + bot reply): the other request created the lead — append to it
        if (e?.code !== 'P2002') throw e;
        lead = await this.prisma.lead.findUnique({ where: { chatSession: dto.session } });
        if (!lead) throw e;
      }
    }

    const payload: any = lead.payload || {};
    const messages = [...(payload.messages || []), entry].slice(-200);
    const data: any = { payload: { ...payload, messages } };
    if (dto.contact || name) {
      // the visitor left (or corrected) a contact: the card in the DB gets the full picture for the managers
      const keep = (lead.rows as any[]).filter(r => !['Имя', 'Контакт', ...visitor.map(v => v.k)].includes(r.k));
      data.rows = [...(name ? [{ k: 'Имя', v: name }] : []), ...(dto.contact ? [{ k: 'Контакт', v: dto.contact }] : []), ...visitor, ...keep];
      if (name) data.name = name;
      const phone = this.phoneOf(dto.contact);
      if (phone) data.phone = phone;
      if (dto.consent === true) data.consent = true;
    }
    if (dto.escalate) data.managerNote = 'Нужен менеджер';
    await this.prisma.lead.update({ where: { id: lead.id }, data });

    const head = dto.role === 'user' ? `👤 <b>${esc(name || 'Посетитель')}:</b>` : '🤖 <b>Бот:</b>';
    const lines = [`${head} ${esc(dto.text)}`];
    if (dto.contact) {
      lines.push(`📞 <b>Контакт:</b> ${esc(dto.contact)}`);
      for (const r of visitor) lines.push(`<b>${esc(r.k)}:</b> ${esc(r.v)}`);
    }
    if (dto.escalate) lines.push('❗ <i>Бот не знает ответа — нужен менеджер</i>');
    try {
      await this.tg.reply(lines.join('\n'), lead.tgMessageId, await this.notifyOpts('CHAT'));
    } catch (e) {
      this.logger.error(`Chat ${dto.session}: Telegram failed — ${e?.message}`);
    }
    return { ok: true };
  }

  // what the manager sees about the visitor besides what he typed: the page, where he came from, the device and the cart
  private visitorRows(dto: ChatMessageDto): { k: string; v: string }[] {
    const rows: { k: string; v: string }[] = [{ k: 'Страница', v: [dto.page || '—', dto.pageTitle ? `(${dto.pageTitle})` : ''].filter(Boolean).join(' ') }];
    if (dto.referrer) rows.push({ k: 'Откуда пришёл', v: dto.referrer });
    if (dto.device) rows.push({ k: 'Устройство', v: dto.device });
    const cart = (dto.cart || []).filter(l => l?.title);
    if (cart.length) {
      const sum = cart.reduce((a, l) => a + (l.price || 0) * (l.count || 1), 0);
      rows.push({ k: 'Корзина', v: cart.map(l => `${l.title}${l.label ? ` · ${l.label}` : ''}${l.count && l.count > 1 ? ` × ${l.count}` : ''}${l.price ? ` — ${l.price.toLocaleString('ru-RU')} ₽` : ''}`).join('\n') + (sum ? `\nИтого по корзине: ${sum.toLocaleString('ru-RU')} ₽ (наличными)` : '') });
    }
    if (dto.promoCode) rows.push({ k: 'Промокод в корзине', v: dto.promoCode });
    return rows;
  }

  // a contact that is a phone number (not a Telegram nick) also goes to the lead's phone field
  private phoneOf(contact?: string): string | null {
    const d = String(contact || '').replace(/\D/g, '');
    return d.length >= 10 ? contact!.trim() : null;
  }

  // настройки «Заявки в Telegram» из админки: свой токен/чат, какие события слать, кнопки
  private async notifyOpts(type: string) {
    const n: any = (await this.settings.get('notify')) || {};
    const tg: any = n;
    const evKey: Record<string, string> = { ORDER: 'order', REPAIR: 'repair', SPECIAL: 'special', TRADE: 'trade', QUICK: 'quick', QA: 'qa' };
    const off = n.ev && evKey[type] && n.ev[evKey[type]] === false;
    return { off, token: tg.token || undefined, chat: tg.chat || undefined, buttons: n.buttons !== false };
  }

  // журнал на странице «Заявки в Telegram»
  private async logNotify(s: string) {
    try {
      const n: any = (await this.settings.get('notify')) || {};
      const t = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      await this.settings.set('notify', { ...n, log: [{ t, s }, ...(n.log || [])].slice(0, 30) });
    } catch { /* журнал не должен ломать заявку */ }
  }

  async dispatch(id: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException();
    try {
      const o = await this.notifyOpts(lead.type);
      if (o.off) {
        await this.prisma.lead.update({ where: { id }, data: { tgStatus: 'PENDING', tgError: 'Отправка отключена в настройках' } });
        return;
      }
      const text = this.tg.buildText(lead.type, lead.rows as any, { totalSum: lead.totalSum, id: lead.id, number: lead.type === 'ORDER' ? `WS-${1000 + lead.number}` : undefined });
      const msg = await this.tg.send(lead.id, text, o);
      await this.prisma.lead.update({ where: { id }, data: { tgStatus: 'SENT', tgMessageId: msg.message_id, tgSentAt: new Date(), tgError: null } });
      this.logNotify(`${lead.type} ${lead.id.slice(0, 6)}: отправлено`);
    } catch (e) {
      this.logger.error(`Lead ${id}: Telegram failed — ${e?.message}`);
      await this.prisma.lead.update({ where: { id }, data: { tgStatus: 'FAILED', tgError: String(e?.message || e).slice(0, 500) } });
      this.logNotify(`${lead.type} ${lead.id.slice(0, 6)}: ошибка — ${String(e?.message || e).slice(0, 120)}`);
    }
  }

  async findAll(page = 1, limit = 30, type?: string, status?: string) {
    const where: any = {};
    if (type) where.type = type;
    if (status) where.status = status;
    const [data, total] = await Promise.all([
      this.prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.lead.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Заявка не найдена');
    return lead;
  }

  async updateStatus(id: string, dto: UpdateLeadStatusDto) {
    await this.findOne(id);
    return this.prisma.lead.update({ where: { id }, data: { status: dto.status as any, managerNote: dto.managerNote } });
  }

  async resend(id: string) {
    await this.dispatch(id);
    return this.findOne(id);
  }

  // кнопка «Взял в работу» в Telegram
  async handleCallback(cb: any) {
    const [, action, id] = String(cb?.data || '').split(':');
    if (action !== 'take' || !id) return this.tg.answer(cb.id, '');
    // the button only exists in the managers' group: a callback that claims to come from any other chat is ignored
    // (the bot would otherwise edit whatever message of whatever chat the request names)
    if (!(await this.fromManagersChat(cb))) {
      this.logger.warn('Telegram callback from an unknown chat ignored');
      return this.tg.answer(cb.id, 'Нет доступа');
    }
    const who = cb.from?.username ? `@${cb.from.username}` : [cb.from?.first_name, cb.from?.last_name].filter(Boolean).join(' ') || 'менеджер';
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) return this.tg.answer(cb.id, 'Заявка не найдена');
    if (lead.status !== 'NEW') return this.tg.answer(cb.id, `Уже в работе: ${lead.takenBy || '—'}`);
    await this.prisma.lead.update({ where: { id }, data: { status: 'IN_WORK', takenBy: who } });
    await this.tg.answer(cb.id, 'Заявка ваша ✅');
    if (cb.message) await this.tg.markTaken(cb.message.message_id, cb.message.chat.id, who);
  }
}
