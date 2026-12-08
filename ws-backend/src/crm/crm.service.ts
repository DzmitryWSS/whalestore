import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { LeadService } from 'src/lead/lead.service';
import { PrismaService } from 'src/prisma.service';
import { SettingsService } from 'src/settings/settings.service';
import { CustomerNoteDto, LeadPatchDto, OrderPatchDto } from './crm.dto';
import { digits, leadNo, ORDER_STEPS, orderNo, parseLines, rowOf } from './crm.util';

// T-Bank payment status -> what the admin shows (table Payment)
export const PAY_LABEL: Record<string, string> = {
  NEW: 'Ожидает оплаты', FORM_SHOWED: 'Ожидает оплаты', AUTHORIZED: 'Деньги заблокированы', CONFIRMED: 'Оплачен онлайн',
  REJECTED: 'Отклонён банком', AUTH_FAIL: 'Оплата не прошла', CANCELED: 'Платёж отменён', DEADLINE_EXPIRED: 'Не оплачен вовремя',
  REVERSED: 'Блокировка снята', PARTIAL_REFUNDED: 'Частичный возврат', REFUNDED: 'Возврат', ERROR: 'Платёж не создан',
};
const ORDER_INCLUDE = { notes: { orderBy: { createdAt: 'asc' as const } }, payments: { orderBy: { createdAt: 'desc' as const } } };

@Injectable()
export class CrmService {
  constructor(private prisma: PrismaService, private settings: SettingsService, private leadSvc: LeadService) { }

  // «Отправить ещё раз»: the lead / order is posted to the managers' Telegram group again
  async resend(id: string) {
    const r = await this.leadSvc.dispatch(id);
    if (!r.ok) throw new HttpException(`Telegram: ${r.error || 'не отправилось'}`, HttpStatus.BAD_GATEWAY);
  }


  // ---------- заявки ----------
  private leadView(l: any) {
    return {
      id: l.id, n: leadNo(l.number), type: l.type, status: l.status, name: l.name, phone: l.phone, source: l.source,
      rows: l.rows, assignee: l.assignee, totalSum: l.totalSum, createdAt: l.createdAt, tgStatus: l.tgStatus,
      notes: (l.notes || []).map((n: any) => ({ id: n.id, user: n.user, text: n.text, createdAt: n.createdAt })),
    };
  }

  async leads(status?: string, type?: string) {
    const where: any = { type: { not: 'ORDER' } };
    if (status) where.status = status;
    if (type) where.type = type;
    const [rows, counts] = await Promise.all([
      this.prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, take: 300, include: { notes: { orderBy: { createdAt: 'asc' } } } }),
      this.prisma.lead.groupBy({ by: ['status'], where: { type: { not: 'ORDER' } }, _count: true }),
    ]);
    return { data: rows.map(r => this.leadView(r)), counts: Object.fromEntries(counts.map(c => [c.status, c._count])) };
  }

  async lead(id: string) {
    const l = await this.prisma.lead.findUnique({ where: { id }, include: { notes: { orderBy: { createdAt: 'asc' } } } });
    if (!l) throw new NotFoundException();
    // переписка чата нужна только в карточке заявки, в список её не отдаём
    const messages = (l.payload as any)?.messages;
    return { ...this.leadView(l), messages: l.type === 'CHAT' && Array.isArray(messages) ? messages : [] };
  }

  async patchLead(id: string, dto: LeadPatchDto, by: string) {
    const cur = await this.prisma.lead.findUnique({ where: { id } });
    if (!cur) throw new NotFoundException();
    await this.prisma.lead.update({ where: { id }, data: { status: dto.status as any, assignee: dto.assignee === '' ? null : dto.assignee } });
    if (dto.status && dto.status !== cur.status) await this.prisma.leadNote.create({ data: { leadId: id, user: by, text: `Статус: ${dto.status}` } });
    return this.lead(id);
  }

  async addNote(id: string, text: string, by: string) {
    await this.prisma.leadNote.create({ data: { leadId: id, user: by, text } });
    return this.lead(id);
  }

  // «Создать заказ из заявки»
  async leadToOrder(id: string, by: string) {
    const l = await this.prisma.lead.findUnique({ where: { id } });
    if (!l) throw new NotFoundException();
    const o = await this.prisma.lead.create({
      data: { type: 'ORDER', name: l.name, phone: l.phone, email: l.email, consent: l.consent, source: `Заявка ${leadNo(l.number)}`, rows: l.rows as any, payload: { fromLead: l.id, lines: [{ name: rowOf(l.rows as any[], 'Хочет купить') || rowOf(l.rows as any[], 'Что привезти') || rowOf(l.rows as any[], 'Товар') || 'Товар', qty: 1, price: 0, imei: '' }] } as any, tgStatus: 'SENT' },
    });
    await this.prisma.leadNote.create({ data: { leadId: o.id, user: by, text: `Заказ создан из заявки ${leadNo(l.number)}` } });
    await this.prisma.leadNote.create({ data: { leadId: l.id, user: by, text: `Создан заказ ${orderNo(o.number)}` } });
    return this.order(o.id);
  }

  // ---------- заказы ----------
  private orderView(l: any) {
    const p: any = l.payload || {};
    const lines = Array.isArray(p.lines) ? p.lines : parseLines(l.rows as any[]);
    // заказ с сайта (payload.payment): totalSum — сумма к оплате по выбранному способу (наценка, промокод, баллы), а цены строк — наличные.
    // После правки состава в админке (payload.lines) считаем по строкам, как раньше.
    const fromSite = !!p.payment && !Array.isArray(p.lines) && !!l.totalSum;
    const total = fromSite ? l.totalSum : lines.reduce((a: number, x: any) => a + (+x.price || 0) * (+x.qty || 1), 0) || l.totalSum || 0;
    return {
      id: l.id, n: orderNo(l.number), createdAt: l.createdAt, name: l.name || rowOf(l.rows as any[], 'Клиент'), phone: l.phone || '',
      email: l.email, step: l.orderStep, stepName: ORDER_STEPS[l.orderStep] || ORDER_STEPS[0], canceled: l.status === 'CANCELED',
      pay: p.pay || p.payment?.label || 'Наличными', dlv: p.dlv || rowOf(l.rows as any[], 'Получение'), comment: p.comment ?? rowOf(l.rows as any[], 'Комментарий'),
      lines, total, items: lines.map((x: any) => x.name + (x.qty > 1 ? ` × ${x.qty}` : '')).join(' + '),
      assignee: l.assignee, tgStatus: l.tgStatus,
      notes: (l.notes || []).map((n: any) => ({ id: n.id, user: n.user, text: n.text, createdAt: n.createdAt })),
      // online payments, newest first (amounts in rubles)
      payments: (l.payments || []).map((x: any) => ({
        id: x.id, method: x.method, paymentId: x.paymentId, status: x.status, label: PAY_LABEL[x.status] || x.status,
        amount: x.amount / 100, paid: x.paidAmount != null ? x.paidAmount / 100 : null, error: x.error, createdAt: x.createdAt, updatedAt: x.updatedAt,
        events: ((x.events as any[]) || []).map(e => ({ status: e.status, label: PAY_LABEL[e.status] || e.status, amount: (e.amount || 0) / 100, at: e.at })),
      })),
    };
  }

  // «Оплачены онлайн»: orders with a confirmed T-Bank payment
  async orders(stepName?: string, pay?: string) {
    const where: any = { type: 'ORDER' };
    if (stepName === 'Отменён') where.status = 'CANCELED';
    else if (stepName) { where.orderStep = ORDER_STEPS.indexOf(stepName); where.status = { not: 'CANCELED' }; }
    if (pay === 'paid') where.payments = { some: { status: 'CONFIRMED' } };
    const rows = await this.prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, take: 300, include: ORDER_INCLUDE });
    return rows.map(r => this.orderView(r));
  }

  async order(id: string) {
    const l = await this.prisma.lead.findUnique({ where: { id }, include: ORDER_INCLUDE });
    if (!l || l.type !== 'ORDER') throw new NotFoundException();
    return this.orderView(l);
  }

  async patchOrder(id: string, dto: OrderPatchDto, by: string) {
    const cur = await this.prisma.lead.findUnique({ where: { id } });
    if (!cur || cur.type !== 'ORDER') throw new NotFoundException();
    const p: any = { ...((cur.payload as any) || {}) };
    const data: any = {};
    const notes: string[] = [];
    if (dto.pay !== undefined && dto.pay !== p.pay) { p.pay = dto.pay; notes.push(`Оплата: ${dto.pay}`); }
    if (dto.dlv !== undefined) p.dlv = dto.dlv;
    if (dto.comment !== undefined) p.comment = dto.comment;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.lines) {
      if (!dto.lines.length) throw new BadRequestException('В заказе должна быть хотя бы одна позиция');
      p.lines = dto.lines.map(l => ({ name: l.name, qty: l.qty, price: l.price, imei: l.imei || '' }));
      data.totalSum = dto.lines.reduce((a, l) => a + l.price * l.qty, 0);
      notes.push('Изменён состав заказа');
    }
    if (dto.canceled === true && cur.status !== 'CANCELED') { data.status = 'CANCELED'; notes.push('Статус: Отменён'); }
    if (dto.canceled === false && cur.status === 'CANCELED') { data.status = 'NEW'; notes.push('Заказ восстановлен'); }
    if (dto.step !== undefined && dto.step !== cur.orderStep) {
      if (dto.step > ORDER_STEPS.length - 1) throw new BadRequestException('Неизвестный статус');
      data.orderStep = dto.step;
      if (dto.canceled === undefined && cur.status === 'CANCELED') data.status = 'NEW';
      data.status = data.status || (dto.step === 4 ? 'DONE' : cur.status === 'NEW' && dto.step > 0 ? 'IN_WORK' : cur.status);
      notes.push(`Статус: ${ORDER_STEPS[dto.step]}`);
    }
    data.payload = p;
    await this.prisma.lead.update({ where: { id }, data });
    for (const text of notes) await this.prisma.leadNote.create({ data: { leadId: id, user: by, text } });
    return this.order(id);
  }

  // ---------- клиенты ----------
  async customers(q = '') {
    const [leads, customers] = await Promise.all([
      this.prisma.lead.findMany({ where: { phone: { not: null } }, select: { phone: true, name: true, type: true, status: true, totalSum: true, createdAt: true } }),
      this.prisma.customer.findMany(),
    ]);
    const map = new Map<string, any>();
    const get = (phone: string, name?: string | null, date?: Date) => {
      const k = digits(phone);
      if (k.length < 11) return null;
      const c = map.get(k) || { key: k, phone: '+' + k, name: '', orders: 0, sum: 0, leads: 0, note: '', last: date };
      if (name && !c.name) c.name = name;
      if (date && (!c.last || date > c.last)) c.last = date;
      map.set(k, c);
      return c;
    };
    for (const l of leads) {
      const c = get(l.phone!, l.name, l.createdAt);
      if (!c) continue;
      if (l.type === 'ORDER') { c.orders++; if (l.status !== 'CANCELED') c.sum += l.totalSum || 0; } else c.leads++;
    }
    for (const cu of customers) {
      const c = get(cu.phone, cu.name, cu.createdAt);
      if (c) { c.note = cu.note || ''; if (cu.name) c.name = cu.name; }
    }
    const needle = q.toLowerCase();
    return [...map.values()].filter(c => !needle || `${c.name} ${c.phone}`.toLowerCase().includes(needle)).sort((a, b) => +new Date(b.last) - +new Date(a.last));
  }

  async customer(phoneRaw: string) {
    const k = digits(phoneRaw);
    const [cu, leads] = await Promise.all([
      this.prisma.customer.findUnique({ where: { phone: k } }),
      this.prisma.lead.findMany({ where: { phone: { contains: k.slice(-10) } }, orderBy: { createdAt: 'desc' }, take: 100, include: { notes: true } }),
    ]);
    const mine = leads.filter(l => digits(l.phone) === k);
    return {
      key: k, phone: '+' + k, name: cu?.name || mine.find(l => l.name)?.name || '', note: cu?.note || '', email: cu?.email || '',
      orders: mine.filter(l => l.type === 'ORDER').map(l => this.orderView(l)),
      leads: mine.filter(l => l.type !== 'ORDER').map(l => this.leadView(l)),
    };
  }

  private async ensureCustomer(phoneRaw: string) {
    const k = digits(phoneRaw);
    if (k.length < 11) throw new BadRequestException('Некорректный телефон');
    return this.prisma.customer.upsert({ where: { phone: k }, update: {}, create: { phone: k } });
  }

  async setNote(phone: string, dto: CustomerNoteDto) {
    const c = await this.ensureCustomer(phone);
    await this.prisma.customer.update({ where: { id: c.id }, data: { note: dto.note } });
    return this.customer(phone);
  }


  // ---------- обзор и отчёты ----------
  async dashboard() {
    const since = new Date(Date.now() - 30 * 86_400_000);
    const [newLeads, newOrders, ord30, variants, noDesc, hit, pendingReviews, pendingQuestions, watchOpen, usedInStock] = await Promise.all([
      this.prisma.lead.count({ where: { type: { not: 'ORDER' }, status: 'NEW' } }),
      this.prisma.lead.count({ where: { type: 'ORDER', orderStep: 0, status: { not: 'CANCELED' } } }),
      this.prisma.lead.findMany({ where: { type: 'ORDER', status: { not: 'CANCELED' }, createdAt: { gte: since } }, select: { totalSum: true } }),
      this.prisma.productVariant.groupBy({ by: ['isAvailable'], _count: true }),
      this.prisma.product.count({ where: { OR: [{ description: null }, { description: '' }] } }),
      this.prisma.product.count(),
      this.prisma.review.count({ where: { status: 'PENDING' } }),
      this.prisma.question.count({ where: { status: 'PENDING' } }),
      this.prisma.watchSub.count({ where: { done: false } }),
      this.prisma.usedDevice.count({ where: { inStock: true } }),
    ]);
    const notify: any = (await this.settings.get('notify')) || {};
    const tg: any = (await this.settings.get('tg')) || {};
    const inStock = variants.find(v => v.isAvailable)?._count || 0;
    const out = variants.find(v => !v.isAvailable)?._count || 0;
    const latest = await this.prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 8, select: { id: true, type: true, number: true, name: true, phone: true, status: true, createdAt: true } });
    return {
      newLeads, newOrders, revenue30: ord30.reduce((a, o) => a + (o.totalSum || 0), 0), orders30: ord30.length,
      pendingReviews: pendingReviews + pendingQuestions, watchOpen, usedInStock,
      notifyConnected: !!notify.token || !!process.env.TELEGRAM_BOT_TOKEN, priceLog: (tg.log || []).slice(0, 6),
      products: hit, variantsInStock: inStock, variantsOut: out, withoutDescription: noDesc,
      latest: latest.map(l => ({ ...l, n: l.type === 'ORDER' ? orderNo(l.number) : leadNo(l.number) })),
    };
  }

  async reports(days = 30) {
    days = [7, 14, 30, 90].includes(days) ? days : 30;
    const now = new Date();
    const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days + 1)); // сутки считаем по UTC
    const orders = await this.prisma.lead.findMany({ where: { type: 'ORDER', status: { not: 'CANCELED' }, createdAt: { gte: since } }, select: { createdAt: true, totalSum: true, payload: true, rows: true } });
    const byDay = new Map<string, { d: string; cnt: number; sum: number }>();
    for (let i = 0; i < days; i++) { const d = new Date(since.getTime() + i * 86_400_000); const k = d.toISOString().slice(0, 10); byDay.set(k, { d: k, cnt: 0, sum: 0 }); }
    const pay: Record<string, number> = {};
    const top: Record<string, number> = {};
    for (const o of orders) {
      const k = o.createdAt.toISOString().slice(0, 10);
      const day = byDay.get(k);
      if (day) { day.cnt++; day.sum += o.totalSum || 0; }
      const p: any = o.payload || {};
      pay[p.pay || 'Наличными'] = (pay[p.pay || 'Наличными'] || 0) + 1;
      const lines = Array.isArray(p.lines) ? p.lines : parseLines(o.rows as any[]);
      for (const l of lines) top[l.name.replace(/\s*\(.*\)\s*$/, '')] = (top[l.name.replace(/\s*\(.*\)\s*$/, '')] || 0) + (+l.qty || 1);
    }
    const sum = [...byDay.values()].reduce((a, x) => a + x.sum, 0);
    const cnt = orders.length;
    const leads = await this.prisma.lead.findMany({ where: { type: { not: 'ORDER' }, createdAt: { gte: since } }, select: { type: true, status: true } });
    const types: Record<string, { all: number; work: number; ok: number }> = {};
    for (const l of leads) {
      const t = (types[l.type] = types[l.type] || { all: 0, work: 0, ok: 0 });
      t.all++; if (l.status === 'IN_WORK' || l.status === 'WAITING') t.work++; if (l.status === 'DONE') t.ok++;
    }
    const okAll = leads.filter(l => l.status === 'DONE').length;
    return {
      days, sum, cnt, avg: cnt ? Math.round(sum / cnt) : 0, leadsConversion: leads.length ? Math.round((okAll / leads.length) * 100) : 0,
      byDay: [...byDay.values()],
      pay: Object.entries(pay).sort((a, b) => b[1] - a[1]).map(([name, n]) => [name, Math.round((n / (cnt || 1)) * 100)]),
      top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 6),
      leadTypes: Object.entries(types).map(([type, v]) => ({ type, ...v, conv: v.all ? Math.round((v.ok / v.all) * 100) : 0 })),
    };
  }
}
