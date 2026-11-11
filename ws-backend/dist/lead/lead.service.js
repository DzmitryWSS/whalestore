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
var LeadService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const lead_telegram_service_1 = require("./lead-telegram.service");
const marketing_service_1 = require("../marketing/marketing.service");
const settings_service_1 = require("../settings/settings.service");
const order_check_1 = require("./order-check");
let LeadService = LeadService_1 = class LeadService {
    constructor(prisma, tg, settings, marketing) {
        this.prisma = prisma;
        this.tg = tg;
        this.settings = settings;
        this.marketing = marketing;
        this.logger = new common_1.Logger(LeadService_1.name);
        this.hits = new Map();
    }
    limit(ip, max = 8) {
        const now = Date.now();
        const list = (this.hits.get(ip) || []).filter(t => now - t < 60_000);
        if (list.length >= max)
            throw new common_1.HttpException('Слишком много заявок, попробуйте через минуту', common_1.HttpStatus.TOO_MANY_REQUESTS);
        list.push(now);
        this.hits.set(ip, list);
    }
    async create(dto, ip) {
        if (dto.website)
            return { ok: true };
        this.limit(ip);
        const isOrder = dto.type === 'ORDER';
        const payload = { ...(dto.payload || {}) };
        const goods = isOrder ? await this.verifyOrderTotal(dto, payload) : null;
        if (isOrder && dto.promoCode) {
            const r = await this.marketing.redeemPromo(dto.promoCode, goods ?? (dto.totalSum || 0));
            if (r.ok)
                payload.promo = { code: r.code, discount: r.discount };
        }
        const lead = await this.prisma.lead.create({
            data: {
                type: dto.type,
                name: dto.name || null,
                phone: dto.phone || null,
                email: dto.email || null,
                source: dto.source || null,
                consent: !!dto.consent,
                totalSum: dto.totalSum ?? null,
                rows: dto.rows,
                payload: payload,
                ip,
            },
        });
        await this.dispatch(lead.id);
        const fresh = await this.prisma.lead.findUnique({ where: { id: lead.id }, select: { id: true, number: true, tgStatus: true } });
        return { ok: true, id: lead.id, number: fresh ? `WS-${1000 + fresh.number}` : undefined, telegram: fresh?.tgStatus };
    }
    async verifyOrderTotal(dto, payload) {
        const products = Array.isArray(payload.products) ? payload.products : [];
        if (!products.length)
            return null;
        const ids = [...new Set(products.map(p => String(p?.selectedVariant?.id ?? '')).filter(Boolean))];
        const rows = ids.length
            ? await this.prisma.productVariant.findMany({ where: { id: { in: ids } }, select: { id: true, productId: true, price: true, simTypes: { select: { id: true, price: true } } } })
            : [];
        const variants = new Map(rows.map(r => [r.id, r]));
        let lines;
        try {
            lines = products.map(p => (0, order_check_1.priceLine)(p, variants));
        }
        catch {
            throw new common_1.BadRequestException('Некорректный состав заказа');
        }
        const goods = (0, order_check_1.expectedGoods)(lines, (0, order_check_1.payKey)(payload));
        let reductions = 0;
        if (dto.promoCode) {
            const r = await this.marketing.checkPromo(dto.promoCode, goods);
            if (r.ok)
                reductions += r.discount;
        }
        if (!(0, order_check_1.coversGoods)(dto.totalSum || 0, reductions, goods)) {
            this.logger.warn(`Order total mismatch: paid ${dto.totalSum} + reductions ${reductions} < goods ${goods}`);
            throw new common_1.BadRequestException(`Цены изменились. Актуальная стоимость товаров — ${goods.toLocaleString('ru-RU')} ₽. Обновите корзину и повторите заказ.`);
        }
        payload.verifiedGoods = goods;
        return goods;
    }
    async fromManagersChat(cb) {
        const chat = cb?.message?.chat?.id;
        if (chat === undefined || chat === null)
            return false;
        const n = (await this.settings.get('notify')) || {};
        const custom = n.same ? ((await this.settings.get('tg')) || {}) : n;
        return [process.env.TELEGRAM_CHAT_ID, custom.chat].filter(Boolean).map(String).includes(String(chat));
    }
    async chat(dto, ip) {
        this.limit(`chat:${ip}`, 60);
        if (dto.contact && dto.consent !== true)
            throw new common_1.BadRequestException('Нужно согласие на обработку персональных данных');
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
            lead = await this.prisma.lead.create({
                data: {
                    type: 'CHAT', name: name || null, phone: this.phoneOf(dto.contact), source: dto.page || null, consent: dto.consent === true,
                    chatSession: dto.session, rows: rows, payload: { messages: [entry] }, ip,
                },
            });
            await this.dispatch(lead.id);
            return { ok: true };
        }
        const payload = lead.payload || {};
        const messages = [...(payload.messages || []), entry].slice(-200);
        const data = { payload: { ...payload, messages } };
        if (dto.contact || name) {
            const keep = lead.rows.filter(r => !['Имя', 'Контакт', ...visitor.map(v => v.k)].includes(r.k));
            data.rows = [...(name ? [{ k: 'Имя', v: name }] : []), ...(dto.contact ? [{ k: 'Контакт', v: dto.contact }] : []), ...visitor, ...keep];
            if (name)
                data.name = name;
            const phone = this.phoneOf(dto.contact);
            if (phone)
                data.phone = phone;
            if (dto.consent === true)
                data.consent = true;
        }
        if (dto.escalate)
            data.managerNote = 'Нужен менеджер';
        await this.prisma.lead.update({ where: { id: lead.id }, data });
        const head = dto.role === 'user' ? `👤 <b>${(0, lead_telegram_service_1.esc)(name || 'Посетитель')}:</b>` : '🤖 <b>Бот:</b>';
        const lines = [`${head} ${(0, lead_telegram_service_1.esc)(dto.text)}`];
        if (dto.contact) {
            lines.push(`📞 <b>Контакт:</b> ${(0, lead_telegram_service_1.esc)(dto.contact)}`);
            for (const r of visitor)
                lines.push(`<b>${(0, lead_telegram_service_1.esc)(r.k)}:</b> ${(0, lead_telegram_service_1.esc)(r.v)}`);
        }
        if (dto.escalate)
            lines.push('❗ <i>Бот не знает ответа — нужен менеджер</i>');
        try {
            await this.tg.reply(lines.join('\n'), lead.tgMessageId, await this.notifyOpts('CHAT'));
        }
        catch (e) {
            this.logger.error(`Chat ${dto.session}: Telegram failed — ${e?.message}`);
        }
        return { ok: true };
    }
    visitorRows(dto) {
        const rows = [{ k: 'Страница', v: [dto.page || '—', dto.pageTitle ? `(${dto.pageTitle})` : ''].filter(Boolean).join(' ') }];
        if (dto.referrer)
            rows.push({ k: 'Откуда пришёл', v: dto.referrer });
        if (dto.device)
            rows.push({ k: 'Устройство', v: dto.device });
        const cart = (dto.cart || []).filter(l => l?.title);
        if (cart.length) {
            const sum = cart.reduce((a, l) => a + (l.price || 0) * (l.count || 1), 0);
            rows.push({ k: 'Корзина', v: cart.map(l => `${l.title}${l.label ? ` · ${l.label}` : ''}${l.count && l.count > 1 ? ` × ${l.count}` : ''}${l.price ? ` — ${l.price.toLocaleString('ru-RU')} ₽` : ''}`).join('\n') + (sum ? `\nИтого по корзине: ${sum.toLocaleString('ru-RU')} ₽ (наличными)` : '') });
        }
        if (dto.promoCode)
            rows.push({ k: 'Промокод в корзине', v: dto.promoCode });
        return rows;
    }
    phoneOf(contact) {
        const d = String(contact || '').replace(/\D/g, '');
        return d.length >= 10 ? contact.trim() : null;
    }
    async notifyOpts(type) {
        const n = (await this.settings.get('notify')) || {};
        const tg = n.same ? ((await this.settings.get('tg')) || {}) : n;
        const evKey = { ORDER: 'order', REPAIR: 'repair', SPECIAL: 'special', TRADE: 'trade', QUICK: 'quick', QA: 'qa' };
        const off = n.ev && evKey[type] && n.ev[evKey[type]] === false;
        return { off, token: tg.token || undefined, chat: tg.chat || undefined, buttons: n.buttons !== false };
    }
    async logNotify(s) {
        try {
            const n = (await this.settings.get('notify')) || {};
            const t = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
            await this.settings.set('notify', { ...n, log: [{ t, s }, ...(n.log || [])].slice(0, 30) });
        }
        catch { }
    }
    async dispatch(id) {
        const lead = await this.prisma.lead.findUnique({ where: { id } });
        if (!lead)
            throw new common_1.NotFoundException();
        try {
            const o = await this.notifyOpts(lead.type);
            if (o.off) {
                await this.prisma.lead.update({ where: { id }, data: { tgStatus: 'PENDING', tgError: 'Отправка отключена в настройках' } });
                return;
            }
            const text = this.tg.buildText(lead.type, lead.rows, { totalSum: lead.totalSum, id: lead.id, number: lead.type === 'ORDER' ? `WS-${1000 + lead.number}` : undefined });
            const msg = await this.tg.send(lead.id, text, o);
            await this.prisma.lead.update({ where: { id }, data: { tgStatus: 'SENT', tgMessageId: msg.message_id, tgSentAt: new Date(), tgError: null } });
            this.logNotify(`${lead.type} ${lead.id.slice(0, 6)}: отправлено`);
        }
        catch (e) {
            this.logger.error(`Lead ${id}: Telegram failed — ${e?.message}`);
            await this.prisma.lead.update({ where: { id }, data: { tgStatus: 'FAILED', tgError: String(e?.message || e).slice(0, 500) } });
            this.logNotify(`${lead.type} ${lead.id.slice(0, 6)}: ошибка — ${String(e?.message || e).slice(0, 120)}`);
        }
    }
    async findAll(page = 1, limit = 30, type, status) {
        const where = {};
        if (type)
            where.type = type;
        if (status)
            where.status = status;
        const [data, total] = await Promise.all([
            this.prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
            this.prisma.lead.count({ where }),
        ]);
        return { data, total, page, limit };
    }
    async findOne(id) {
        const lead = await this.prisma.lead.findUnique({ where: { id } });
        if (!lead)
            throw new common_1.NotFoundException('Заявка не найдена');
        return lead;
    }
    async updateStatus(id, dto) {
        await this.findOne(id);
        return this.prisma.lead.update({ where: { id }, data: { status: dto.status, managerNote: dto.managerNote } });
    }
    async resend(id) {
        await this.dispatch(id);
        return this.findOne(id);
    }
    async handleCallback(cb) {
        const [, action, id] = String(cb?.data || '').split(':');
        if (action !== 'take' || !id)
            return this.tg.answer(cb.id, '');
        if (!(await this.fromManagersChat(cb))) {
            this.logger.warn('Telegram callback from an unknown chat ignored');
            return this.tg.answer(cb.id, 'Нет доступа');
        }
        const who = cb.from?.username ? `@${cb.from.username}` : [cb.from?.first_name, cb.from?.last_name].filter(Boolean).join(' ') || 'менеджер';
        const lead = await this.prisma.lead.findUnique({ where: { id } });
        if (!lead)
            return this.tg.answer(cb.id, 'Заявка не найдена');
        if (lead.status !== 'NEW')
            return this.tg.answer(cb.id, `Уже в работе: ${lead.takenBy || '—'}`);
        await this.prisma.lead.update({ where: { id }, data: { status: 'IN_WORK', takenBy: who } });
        await this.tg.answer(cb.id, 'Заявка ваша ✅');
        if (cb.message)
            await this.tg.markTaken(cb.message.message_id, cb.message.chat.id, who);
    }
};
exports.LeadService = LeadService;
exports.LeadService = LeadService = LeadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, lead_telegram_service_1.LeadTelegramService, settings_service_1.SettingsService, marketing_service_1.MarketingService])
], LeadService);
//# sourceMappingURL=lead.service.js.map