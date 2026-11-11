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
var LeadTelegramService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadTelegramService = exports.esc = exports.LEAD_TITLES = void 0;
const common_1 = require("@nestjs/common");
const TelegramBot = require("node-telegram-bot-api");
exports.LEAD_TITLES = {
    ORDER: ['🛒', 'Новый заказ'],
    TRADE: ['🔄', 'Заявка на трейд-ин'],
    QUICK: ['⚡', 'Быстрая оценка трейд-ина'],
    QA: ['❓', 'Вопрос о товаре'],
    SPECIAL: ['📦', 'Привезти под заказ'],
    REPAIR: ['🔧', 'Заявка на ремонт'],
    HELP: ['📞', 'Заказ звонка'],
    PICKER: ['🎯', 'Подбор по бюджету'],
    CHAT: ['💬', 'Вопрос из чата'],
    OTHER: ['📩', 'Заявка с сайта'],
};
const ROW_ICONS = {
    'Клиент': '👤', 'Имя': '👤', 'Посетитель': '👤', 'Телефон': '📞', 'Контакт': '📞', 'Email': '✉️', 'Telegram': '✈️',
    'Получение': '🚚', 'Комментарий': '💬', 'Сообщение': '💬', 'Ответ бота': '🤖', 'Вопрос': '❓', 'Страница': '🔗',
    'Устройство': '📱', 'Тип устройства': '📱', 'Модель': '📱', 'Старое устройство': '📱', 'Состояние': '🔍', 'Оценка': '💰',
    'Хочет купить': '🛒', 'Проблема': '🔧', 'Работа': '🛠', 'Симптом': '⚠️', 'Ориентир по цене': '💵', 'Удобно приехать': '🕒',
    'Оплата': '💳', 'Промокод / сертификат': '🏷', 'Списано баллов': '🎁', 'Статус': '❗', 'Согласие на обработку данных': '✅', 'Раньше обслуживали у нас': '🔁',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
exports.esc = esc;
let LeadTelegramService = LeadTelegramService_1 = class LeadTelegramService {
    constructor() {
        this.logger = new common_1.Logger(LeadTelegramService_1.name);
        this.chatId = process.env.TELEGRAM_CHAT_ID;
        this.custom = new Map();
        const token = process.env.TELEGRAM_BOT_TOKEN;
        if (!token) {
            this.logger.error('TELEGRAM_BOT_TOKEN is missing — заявки будут сохраняться, но не уходить в Telegram');
            return;
        }
        this.bot = new TelegramBot(token, {
            polling: false,
            baseApiUrl: process.env.TELEGRAM_API_URL || 'https://api.telegram.org',
            request: { family: 4, timeout: 30000 },
        });
    }
    async onModuleInit() {
        const url = process.env.TELEGRAM_WEBHOOK_URL;
        if (!this.bot || !url)
            return;
        if (!process.env.TELEGRAM_WEBHOOK_SECRET) {
            this.logger.error('TELEGRAM_WEBHOOK_URL is set but TELEGRAM_WEBHOOK_SECRET is not — webhook NOT registered');
            return;
        }
        try {
            await this.bot.setWebHook(url, { secret_token: process.env.TELEGRAM_WEBHOOK_SECRET, allowed_updates: ['callback_query'] });
            this.logger.log(`Webhook set: ${url}`);
        }
        catch (e) {
            this.logger.error(`setWebHook failed: ${e?.message}`);
        }
    }
    botFor(token) {
        if (!token)
            return this.bot;
        if (!this.custom.has(token)) {
            this.custom.set(token, new TelegramBot(token, { polling: false, baseApiUrl: process.env.TELEGRAM_API_URL || 'https://api.telegram.org', request: { family: 4, timeout: 30000 } }));
        }
        return this.custom.get(token);
    }
    get enabled() {
        return !!this.bot && !!this.chatId;
    }
    buildText(type, rows, extra) {
        const [emoji, title] = exports.LEAD_TITLES[type] || exports.LEAD_TITLES.OTHER;
        const time = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
        const out = [`<b>${emoji} ${title}${extra?.number ? ' ' + extra.number : ''}</b>`];
        const line = (k, v) => `${ROW_ICONS[k] || '▫️'} <b>${(0, exports.esc)(k)}:</b> ${(0, exports.esc)(v)}`;
        let block = [];
        const flush = () => { if (block.length)
            out.push(block.join('\n')); block = []; };
        for (const r of rows.filter(r => r.v !== '' && r.v != null)) {
            const v = String(r.v);
            if (r.k === 'Товары') {
                flush();
                const items = v.split('\n').filter(Boolean);
                out.push(`📦 <b>Товары (${items.length})</b>\n` + items.map((it, i) => {
                    const m = it.match(/^(.*?) — (.*)$/);
                    return m ? `${i + 1}. <b>${(0, exports.esc)(m[1])}</b>\n     <i>${(0, exports.esc)(m[2])}</i>` : `${i + 1}. ${(0, exports.esc)(it)}`;
                }).join('\n'));
            }
            else if (r.k === 'Услуги') {
                flush();
                const items = v.split('\n').filter(Boolean);
                out.push(`🛠 <b>Услуги</b>\n` + items.map(it => `  ▪️ ${(0, exports.esc)(it)}`).join('\n'));
            }
            else if (r.k === 'Итого') {
                flush();
                out.push(`━━━━━━━━━━━━━━\n💰 <b>Итого: ${(0, exports.esc)(v)}</b>`);
            }
            else if (v.includes('\n')) {
                flush();
                out.push(`${ROW_ICONS[r.k] || '▫️'} <b>${(0, exports.esc)(r.k)}:</b>\n${(0, exports.esc)(v)}`);
            }
            else {
                block.push(line(r.k, v));
                if (r.k === 'Email' || r.k === 'Получение')
                    flush();
            }
        }
        flush();
        out.push(`<i>🌐 whalestore.ru · ${time}</i>`);
        return out.join('\n\n');
    }
    buttons(id, status = 'NEW', on = true) {
        const row = [];
        if (!on)
            return undefined;
        if (status === 'NEW')
            row.push({ text: '✅ Взял в работу', callback_data: `lead:take:${id}` });
        const admin = process.env.ADMIN_URL;
        if (admin)
            row.push({ text: 'Открыть в админке ↗', url: `${admin.replace(/\/$/, '')}/leads/${id}` });
        return row.length ? { inline_keyboard: [row] } : undefined;
    }
    async send(id, text, opts = {}) {
        const bot = this.botFor(opts.token);
        const chat = opts.chat || this.chatId;
        if (!bot || !chat)
            throw new Error('Telegram is not configured');
        return bot.sendMessage(chat, text.slice(0, 4000), {
            parse_mode: 'HTML',
            disable_web_page_preview: true,
            reply_markup: this.buttons(id, 'NEW', opts.buttons !== false),
        });
    }
    async reply(text, replyTo, opts = {}) {
        const bot = this.botFor(opts.token);
        const chat = opts.chat || this.chatId;
        if (!bot || !chat)
            throw new Error('Telegram is not configured');
        return bot.sendMessage(chat, text.slice(0, 4000), {
            parse_mode: 'HTML',
            disable_web_page_preview: true,
            ...(replyTo ? { reply_to_message_id: replyTo, allow_sending_without_reply: true } : {}),
        });
    }
    async probe(token, chat) {
        const bot = this.botFor(token);
        await bot.getChat(chat);
        return true;
    }
    async markTaken(messageId, chatId, who) {
        try {
            await this.bot.editMessageReplyMarkup({ inline_keyboard: [[{ text: `👤 В работе: ${who}`, callback_data: 'lead:noop' }]] }, { chat_id: chatId, message_id: messageId });
        }
        catch (e) {
            this.logger.warn(`editMessageReplyMarkup: ${e?.message}`);
        }
    }
    answer(callbackId, text) {
        return this.bot?.answerCallbackQuery(callbackId, { text }).catch(() => undefined);
    }
};
exports.LeadTelegramService = LeadTelegramService;
exports.LeadTelegramService = LeadTelegramService = LeadTelegramService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LeadTelegramService);
//# sourceMappingURL=lead-telegram.service.js.map