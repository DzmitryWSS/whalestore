"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrmService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const settings_service_1 = require("../settings/settings.service");
const crm_util_1 = require("./crm.util");
let CrmService = class CrmService {
    constructor(prisma, settings) {
        this.prisma = prisma;
        this.settings = settings;
    }
    leadView(l) {
        return {
            id: l.id, n: (0, crm_util_1.leadNo)(l.number), type: l.type, status: l.status, name: l.name, phone: l.phone, source: l.source,
            rows: l.rows, assignee: l.assignee, totalSum: l.totalSum, createdAt: l.createdAt, tgStatus: l.tgStatus,
            notes: (l.notes || []).map((n) => ({ id: n.id, user: n.user, text: n.text, createdAt: n.createdAt })),
        };
    }
    async leads(status, type) {
        const where = { type: { not: 'ORDER' } };
        if (status)
            where.status = status;
        if (type)
            where.type = type;
        const [rows, counts] = await Promise.all([
            this.prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, take: 300, include: { notes: { orderBy: { createdAt: 'asc' } } } }),
            this.prisma.lead.groupBy({ by: ['status'], where: { type: { not: 'ORDER' } }, _count: true }),
        ]);
        return { data: rows.map(r => this.leadView(r)), counts: Object.fromEntries(counts.map(c => [c.status, c._count])) };
    }
    async lead(id) {
        const l = await this.prisma.lead.findUnique({ where: { id }, include: { notes: { orderBy: { createdAt: 'asc' } } } });
        if (!l)
            throw new common_1.NotFoundException();
        return this.leadView(l);
    }
    async patchLead(id, dto, by) {
        const cur = await this.prisma.lead.findUnique({ where: { id } });
        if (!cur)
            throw new common_1.NotFoundException();
        await this.prisma.lead.update({ where: { id }, data: { status: dto.status, assignee: dto.assignee === '' ? null : dto.assignee } });
        if (dto.status && dto.status !== cur.status)
            await this.prisma.leadNote.create({ data: { leadId: id, user: by, text: `Статус: ${dto.status}` } });
        return this.lead(id);
    }
    async addNote(id, text, by) {
        await this.prisma.leadNote.create({ data: { leadId: id, user: by, text } });
        return this.lead(id);
    }
    async leadToOrder(id, by) {
        const l = await this.prisma.lead.findUnique({ where: { id } });
        if (!l)
            throw new common_1.NotFoundException();
        const o = await this.prisma.lead.create({
            data: { type: 'ORDER', name: l.name, phone: l.phone, email: l.email, consent: l.consent, source: `Заявка ${(0, crm_util_1.leadNo)(l.number)}`, rows: l.rows, payload: { fromLead: l.id, lines: [{ name: (0, crm_util_1.rowOf)(l.rows, 'Хочет купить') || (0, crm_util_1.rowOf)(l.rows, 'Что привезти') || (0, crm_util_1.rowOf)(l.rows, 'Товар') || 'Товар', qty: 1, price: 0, imei: '' }] }, tgStatus: 'SENT' },
        });
        await this.prisma.leadNote.create({ data: { leadId: o.id, user: by, text: `Заказ создан из заявки ${(0, crm_util_1.leadNo)(l.number)}` } });
        await this.prisma.leadNote.create({ data: { leadId: l.id, user: by, text: `Создан заказ ${(0, crm_util_1.orderNo)(o.number)}` } });
        return this.order(o.id);
    }
    orderView(l) {
        const p = l.payload || {};
        const lines = Array.isArray(p.lines) ? p.lines : (0, crm_util_1.parseLines)(l.rows);
        const fromSite = !!p.payment && !Array.isArray(p.lines) && !!l.totalSum;
        const total = fromSite ? l.totalSum : lines.reduce((a, x) => a + (+x.price || 0) * (+x.qty || 1), 0) || l.totalSum || 0;
        return {
            id: l.id, n: (0, crm_util_1.orderNo)(l.number), createdAt: l.createdAt, name: l.name || (0, crm_util_1.rowOf)(l.rows, 'Клиент'), phone: l.phone || '',
            email: l.email, step: l.orderStep, stepName: crm_util_1.ORDER_STEPS[l.orderStep] || crm_util_1.ORDER_STEPS[0], canceled: l.status === 'CANCELED',
            pay: p.pay || p.payment?.label || 'Наличными', dlv: p.dlv || (0, crm_util_1.rowOf)(l.rows, 'Получение'), comment: p.comment ?? (0, crm_util_1.rowOf)(l.rows, 'Комментарий'),
            lines, total, items: lines.map((x) => x.name + (x.qty > 1 ? ` × ${x.qty}` : '')).join(' + '),
            assignee: l.assignee,
            notes: (l.notes || []).map((n) => ({ id: n.id, user: n.user, text: n.text, createdAt: n.createdAt })),
        };
    }
    async orders(stepName) {
        const where = { type: 'ORDER' };
        if (stepName === 'Отменён')
            where.status = 'CANCELED';
        else if (stepName) {
            where.orderStep = crm_util_1.ORDER_STEPS.indexOf(stepName);
            where.status = { not: 'CANCELED' };
        }
        const rows = await this.prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, take: 300, include: { notes: { orderBy: { createdAt: 'asc' } } } });
        return rows.map(r => this.orderView(r));
    }
    async order(id) {
        const l = await this.prisma.lead.findUnique({ where: { id }, include: { notes: { orderBy: { createdAt: 'asc' } } } });
        if (!l || l.type !== 'ORDER')
            throw new common_1.NotFoundException();
        return this.orderView(l);
    }
    async patchOrder(id, dto, by) {
        const cur = await this.prisma.lead.findUnique({ where: { id } });
        if (!cur || cur.type !== 'ORDER')
            throw new common_1.NotFoundException();
        const p = { ...(cur.payload || {}) };
        const data = {};
        const notes = [];
        if (dto.pay !== undefined && dto.pay !== p.pay) {
            p.pay = dto.pay;
            notes.push(`Оплата: ${dto.pay}`);
        }
        if (dto.dlv !== undefined)
            p.dlv = dto.dlv;
        if (dto.comment !== undefined)
            p.comment = dto.comment;
        if (dto.phone !== undefined)
            data.phone = dto.phone;
        if (dto.lines) {
            if (!dto.lines.length)
                throw new common_1.BadRequestException('В заказе должна быть хотя бы одна позиция');
            p.lines = dto.lines.map(l => ({ name: l.name, qty: l.qty, price: l.price, imei: l.imei || '' }));
            data.totalSum = dto.lines.reduce((a, l) => a + l.price * l.qty, 0);
            notes.push('Изменён состав заказа');
        }
        if (dto.canceled === true && cur.status !== 'CANCELED') {
            data.status = 'CANCELED';
            notes.push('Статус: Отменён');
        }
        if (dto.canceled === false && cur.status === 'CANCELED') {
            data.status = 'NEW';
            notes.push('Заказ восстановлен');
        }
        if (dto.step !== undefined && dto.step !== cur.orderStep) {
            if (dto.step > crm_util_1.ORDER_STEPS.length - 1)
                throw new common_1.BadRequestException('Неизвестный статус');
            data.orderStep = dto.step;
            if (dto.canceled === undefined && cur.status === 'CANCELED')
                data.status = 'NEW';
            data.status = data.status || (dto.step === 4 ? 'DONE' : cur.status === 'NEW' && dto.step > 0 ? 'IN_WORK' : cur.status);
            notes.push(`Статус: ${crm_util_1.ORDER_STEPS[dto.step]}`);
        }
        data.payload = p;
        await this.prisma.lead.update({ where: { id }, data });
        for (const text of notes)
            await this.prisma.leadNote.create({ data: { leadId: id, user: by, text } });
        return this.order(id);
    }
    async customers(q = '') {
        const [leads, customers] = await Promise.all([
            this.prisma.lead.findMany({ where: { phone: { not: null } }, select: { phone: true, name: true, type: true, status: true, totalSum: true, createdAt: true } }),
            this.prisma.customer.findMany(),
        ]);
        const map = new Map();
        const get = (phone, name, date) => {
            const k = (0, crm_util_1.digits)(phone);
            if (k.length < 11)
                return null;
            const c = map.get(k) || { key: k, phone: '+' + k, name: '', orders: 0, sum: 0, leads: 0, note: '', last: date };
            if (name && !c.name)
                c.name = name;
            if (date && (!c.last || date > c.last))
                c.last = date;
            map.set(k, c);
            return c;
        };
        for (const l of leads) {
            const c = get(l.phone, l.name, l.createdAt);
            if (!c)
                continue;
            if (l.type === 'ORDER') {
                c.orders++;
                if (l.status !== 'CANCELED')
                    c.sum += l.totalSum || 0;
            }
            else
                c.leads++;
        }
        for (const cu of customers) {
            const c = get(cu.phone, cu.name, cu.createdAt);
            if (c) {
                c.note = cu.note || '';
                if (cu.name)
                    c.name = cu.name;
            }
        }
        const needle = q.toLowerCase();
        return [...map.values()].filter(c => !needle || `${c.name} ${c.phone}`.toLowerCase().includes(needle)).sort((a, b) => +new Date(b.last) - +new Date(a.last));
    }
    async customer(phoneRaw) {
        const k = (0, crm_util_1.digits)(phoneRaw);
        const [cu, leads] = await Promise.all([
            this.prisma.customer.findUnique({ where: { phone: k } }),
            this.prisma.lead.findMany({ where: { phone: { contains: k.slice(-10) } }, orderBy: { createdAt: 'desc' }, take: 100, include: { notes: true } }),
        ]);
        const mine = leads.filter(l => (0, crm_util_1.digits)(l.phone) === k);
        return {
            key: k, phone: '+' + k, name: cu?.name || mine.find(l => l.name)?.name || '', note: cu?.note || '', email: cu?.email || '',
            orders: mine.filter(l => l.type === 'ORDER').map(l => this.orderView(l)),
            leads: mine.filter(l => l.type !== 'ORDER').map(l => this.leadView(l)),
        };
    }
    async ensureCustomer(phoneRaw) {
        const k = (0, crm_util_1.digits)(phoneRaw);
        if (k.length < 11)
            throw new common_1.BadRequestException('Некорректный телефон');
        return this.prisma.customer.upsert({ where: { phone: k }, update: {}, create: { phone: k } });
    }
    async setNote(phone, dto) {
        const c = await this.ensureCustomer(phone);
        await this.prisma.customer.update({ where: { id: c.id }, data: { note: dto.note } });
        return this.customer(phone);
    }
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
        const notify = (await this.settings.get('notify')) || {};
        const tg = (await this.settings.get('tg')) || {};
        const inStock = variants.find(v => v.isAvailable)?._count || 0;
        const out = variants.find(v => !v.isAvailable)?._count || 0;
        const latest = await this.prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 8, select: { id: true, type: true, number: true, name: true, phone: true, status: true, createdAt: true } });
        return {
            newLeads, newOrders, revenue30: ord30.reduce((a, o) => a + (o.totalSum || 0), 0), orders30: ord30.length,
            pendingReviews: pendingReviews + pendingQuestions, watchOpen, usedInStock,
            notifyConnected: !!(notify.same ? tg.token : notify.token) || !!process.env.TELEGRAM_BOT_TOKEN, tgConnected: !!tg.connected, priceLog: (tg.log || []).slice(0, 6),
            products: hit, variantsInStock: inStock, variantsOut: out, withoutDescription: noDesc,
            latest: latest.map(l => ({ ...l, n: l.type === 'ORDER' ? (0, crm_util_1.orderNo)(l.number) : (0, crm_util_1.leadNo)(l.number) })),
        };
    }
    async reports(days = 30) {
        days = [7, 14, 30, 90].includes(days) ? days : 30;
        const now = new Date();
        const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days + 1));
        const orders = await this.prisma.lead.findMany({ where: { type: 'ORDER', status: { not: 'CANCELED' }, createdAt: { gte: since } }, select: { createdAt: true, totalSum: true, payload: true, rows: true } });
        const byDay = new Map();
        for (let i = 0; i < days; i++) {
            const d = new Date(since.getTime() + i * 86_400_000);
            const k = d.toISOString().slice(0, 10);
            byDay.set(k, { d: k, cnt: 0, sum: 0 });
        }
        const pay = {};
        const top = {};
        for (const o of orders) {
            const k = o.createdAt.toISOString().slice(0, 10);
            const day = byDay.get(k);
            if (day) {
                day.cnt++;
                day.sum += o.totalSum || 0;
            }
            const p = o.payload || {};
            pay[p.pay || 'Наличными'] = (pay[p.pay || 'Наличными'] || 0) + 1;
            const lines = Array.isArray(p.lines) ? p.lines : (0, crm_util_1.parseLines)(o.rows);
            for (const l of lines)
                top[l.name.replace(/\s*\(.*\)\s*$/, '')] = (top[l.name.replace(/\s*\(.*\)\s*$/, '')] || 0) + (+l.qty || 1);
        }
        const sum = [...byDay.values()].reduce((a, x) => a + x.sum, 0);
        const cnt = orders.length;
        const leads = await this.prisma.lead.findMany({ where: { type: { not: 'ORDER' }, createdAt: { gte: since } }, select: { type: true, status: true } });
        const types = {};
        for (const l of leads) {
            const t = (types[l.type] = types[l.type] || { all: 0, work: 0, ok: 0 });
            t.all++;
            if (l.status === 'IN_WORK' || l.status === 'WAITING')
                t.work++;
            if (l.status === 'DONE')
                t.ok++;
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
};
exports.CrmService = CrmService;
exports.CrmService = CrmService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, settings_service_1.SettingsService])
], CrmService);
//# sourceMappingURL=crm.service.js.map