import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as TelegramBot from 'node-telegram-bot-api';

export const LEAD_TITLES: Record<string, [string, string]> = {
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

const ROW_ICONS: Record<string, string> = {
  'Клиент': '👤', 'Имя': '👤', 'Посетитель': '👤', 'Телефон': '📞', 'Контакт': '📞', 'Email': '✉️', 'Telegram': '✈️',
  'Получение': '🚚', 'Комментарий': '💬', 'Сообщение': '💬', 'Ответ бота': '🤖', 'Вопрос': '❓', 'Страница': '🔗',
  'Устройство': '📱', 'Тип устройства': '📱', 'Модель': '📱', 'Старое устройство': '📱', 'Состояние': '🔍', 'Оценка': '💰',
  'Хочет купить': '🛒', 'Проблема': '🔧', 'Работа': '🛠', 'Симптом': '⚠️', 'Ориентир по цене': '💵', 'Удобно приехать': '🕒',
  'Оплата': '💳', 'Промокод / сертификат': '🏷', 'Списано баллов': '🎁', 'Статус': '❗', 'Согласие на обработку данных': '✅', 'Раньше обслуживали у нас': '🔁',
};

export const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Отправка заявок в Telegram-группу менеджеров (HTML-формат, кнопки под сообщением)
@Injectable()
export class LeadTelegramService implements OnModuleInit {
  private readonly logger = new Logger(LeadTelegramService.name);
  private bot: TelegramBot;
  private chatId = process.env.TELEGRAM_CHAT_ID;

  constructor() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      this.logger.error('TELEGRAM_BOT_TOKEN is missing — заявки будут сохраняться, но не уходить в Telegram');
      return;
    }
    this.bot = new TelegramBot(token, {
      polling: false,
      baseApiUrl: process.env.TELEGRAM_API_URL || 'https://api.telegram.org',
      request: { family: 4, timeout: 30000 },
    } as any);
  }

  // Если задан TELEGRAM_WEBHOOK_URL — кнопка «Взял в работу» начинает работать
  async onModuleInit() {
    const url = process.env.TELEGRAM_WEBHOOK_URL;
    if (!this.bot || !url) return;
    // without a secret the endpoint refuses every update (see LeadController.webhook): registering it would only break the button
    if (!process.env.TELEGRAM_WEBHOOK_SECRET) {
      this.logger.error('TELEGRAM_WEBHOOK_URL is set but TELEGRAM_WEBHOOK_SECRET is not — webhook NOT registered');
      return;
    }
    try {
      await this.bot.setWebHook(url, { secret_token: process.env.TELEGRAM_WEBHOOK_SECRET, allowed_updates: ['callback_query'] } as any);
      this.logger.log(`Webhook set: ${url}`);
    } catch (e) {
      this.logger.error(`setWebHook failed: ${e?.message}`);
    }
  }

  // токен и чат можно переопределить в админке (раздел «Заявки в Telegram»)
  private custom = new Map<string, TelegramBot>();
  private botFor(token?: string) {
    if (!token) return this.bot;
    if (!this.custom.has(token)) {
      this.custom.set(token, new TelegramBot(token, { polling: false, baseApiUrl: process.env.TELEGRAM_API_URL || 'https://api.telegram.org', request: { family: 4, timeout: 30000 } } as any));
    }
    return this.custom.get(token);
  }

  get enabled() {
    return !!this.bot && !!this.chatId;
  }

  // «Заголовок → блоки с эмодзи → итог». Многострочные поля (Товары, Услуги) раскладываются списком.
  buildText(type: string, rows: { k: string; v: string }[], extra?: { totalSum?: number | null; id?: string; number?: string }) {
    const [emoji, title] = LEAD_TITLES[type] || LEAD_TITLES.OTHER;
    const time = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const out: string[] = [`<b>${emoji} ${title}${extra?.number ? ' ' + extra.number : ''}</b>`];
    const line = (k: string, v: string) => `${ROW_ICONS[k] || '▫️'} <b>${esc(k)}:</b> ${esc(v)}`;

    let block: string[] = [];
    const flush = () => { if (block.length) out.push(block.join('\n')); block = []; };

    for (const r of rows.filter(r => r.v !== '' && r.v != null)) {
      const v = String(r.v);
      if (r.k === 'Товары') {
        flush();
        const items = v.split('\n').filter(Boolean);
        out.push(`📦 <b>Товары (${items.length})</b>\n` + items.map((it, i) => {
          const m = it.match(/^(.*?) — (.*)$/);
          return m ? `${i + 1}. <b>${esc(m[1])}</b>\n     <i>${esc(m[2])}</i>` : `${i + 1}. ${esc(it)}`;
        }).join('\n'));
      } else if (r.k === 'Услуги') {
        flush();
        const items = v.split('\n').filter(Boolean);
        out.push(`🛠 <b>Услуги</b>\n` + items.map(it => `  ▪️ ${esc(it)}`).join('\n'));
      } else if (r.k === 'Итого') {
        flush();
        out.push(`━━━━━━━━━━━━━━\n💰 <b>Итого: ${esc(v)}</b>`);
      } else if (v.includes('\n')) {
        flush();
        out.push(`${ROW_ICONS[r.k] || '▫️'} <b>${esc(r.k)}:</b>\n${esc(v)}`);
      } else {
        block.push(line(r.k, v));
        if (r.k === 'Email' || r.k === 'Получение') flush(); // контакты и доставка — отдельными блоками
      }
    }
    flush();
    out.push(`<i>🌐 whalestore.ru · ${time}</i>`);
    return out.join('\n\n');
  }

  buttons(id: string, status = 'NEW', on = true) {
    const row: any[] = [];
    if (!on) return undefined;
    if (status === 'NEW') row.push({ text: '✅ Взял в работу', callback_data: `lead:take:${id}` });
    const admin = process.env.ADMIN_URL;
    if (admin) row.push({ text: 'Открыть в админке ↗', url: `${admin.replace(/\/$/, '')}/leads/${id}` });
    return row.length ? { inline_keyboard: [row] } : undefined;
  }

  async send(id: string, text: string, opts: { token?: string; chat?: string; buttons?: boolean } = {}) {
    const bot = this.botFor(opts.token);
    const chat = opts.chat || this.chatId;
    if (!bot || !chat) throw new Error('Telegram is not configured');
    return bot.sendMessage(chat, text.slice(0, 4000), {
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: this.buttons(id, 'NEW', opts.buttons !== false),
    } as any);
  }

  // продолжение диалога: ответом на первое сообщение заявки (в группе это ветка)
  async reply(text: string, replyTo?: number | null, opts: { token?: string; chat?: string } = {}) {
    const bot = this.botFor(opts.token);
    const chat = opts.chat || this.chatId;
    if (!bot || !chat) throw new Error('Telegram is not configured');
    return bot.sendMessage(chat, text.slice(0, 4000), {
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      ...(replyTo ? { reply_to_message_id: replyTo, allow_sending_without_reply: true } : {}),
    } as any);
  }

  // проверка: бот видит канал/чат с прайсом
  async probe(token: string, chat: string) {
    const bot = this.botFor(token);
    await bot.getChat(chat);
    return true;
  }

  async markTaken(messageId: number, chatId: number | string, who: string) {
    try {
      await this.bot.editMessageReplyMarkup(
        { inline_keyboard: [[{ text: `👤 В работе: ${who}`, callback_data: 'lead:noop' }]] } as any,
        { chat_id: chatId, message_id: messageId } as any,
      );
    } catch (e) {
      this.logger.warn(`editMessageReplyMarkup: ${e?.message}`);
    }
  }

  answer(callbackId: string, text: string) {
    return this.bot?.answerCallbackQuery(callbackId, { text }).catch(() => undefined);
  }
}
