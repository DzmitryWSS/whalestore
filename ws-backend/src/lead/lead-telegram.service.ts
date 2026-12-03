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

  // переписка чата для поста: последние сообщения, которые помещаются в budget символов (текст уже экранирован, теги не рвутся)
  transcript(messages: { role: string; text: string }[], budget: number) {
    const out: string[] = [];
    let left = budget;
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      const raw = String(m.text);
      const l = `${m.role === 'user' ? '👤' : '🤖'} ${esc(raw.length > 500 ? raw.slice(0, 500) + '…' : raw)}`;
      if (l.length + 1 > left) { out.unshift('… начало переписки — в админке'); break; }
      out.unshift(l);
      left -= l.length + 1;
    }
    return out.join('\n');
  }

  // пост заявки из чата: карточка посетителя + переписка
  buildChatText(rows: { k: string; v: string }[], messages: { role: string; text: string }[], extra: { id?: string } = {}) {
    // первое сообщение есть в переписке, отдельной строкой его не повторяем
    const base = this.buildText('CHAT', rows.filter(r => !['Сообщение', 'Ответ бота', 'Статус'].includes(r.k)), extra);
    const log = this.transcript(messages, 3850 - base.length);
    if (!log) return base;
    const at = base.lastIndexOf('\n\n'); // переписка — перед подписью сайта
    return `${base.slice(0, at)}\n\n💬 <b>Переписка</b>\n${log}${base.slice(at)}`;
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

  // новое сообщение в чате: дописываем в тот же пост (правка не даёт уведомления).
  // Клавиатуру передаём заново, иначе Telegram её уберёт.
  async edit(id: string, messageId: number, text: string, opts: { token?: string; chat?: string; buttons?: boolean } = {}, state: { status?: string; takenBy?: string | null } = {}) {
    const bot = this.botFor(opts.token);
    const chat = opts.chat || this.chatId;
    if (!bot || !chat) throw new Error('Telegram is not configured');
    const taken = state.status !== 'NEW' && state.takenBy;
    return bot.editMessageText(text.slice(0, 4000), {
      chat_id: chat,
      message_id: messageId,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: taken ? this.takenMarkup(state.takenBy!) : this.buttons(id, state.status, opts.buttons !== false),
    } as any);
  }

  private takenMarkup(who: string) {
    return { inline_keyboard: [[{ text: `👤 В работе: ${who}`, callback_data: 'lead:noop' }]] };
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
        this.takenMarkup(who) as any,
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
