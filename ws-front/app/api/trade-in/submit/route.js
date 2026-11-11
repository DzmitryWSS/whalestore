import { NextResponse } from "next/server";
import axios from "axios";
import { clientIp, hit } from "@/lib/server-rate-limit";

// Everything here comes from an anonymous visitor and ends up in the managers' Telegram chat (Markdown): cap the lengths,
// accept only plain values and escape the Markdown characters so a visitor cannot format or link the message.
const text = (v, max = 120) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
const md = (v, max) => text(v, max).replace(/([_*`\[\]\\])/g, "\\$1");

export async function POST(request) {
  try {
    // a request costs a Telegram message: 5 per 10 minutes per client address
    const rl = hit(`tradein:${clientIp(request.headers)}`, 5, 600_000);
    if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.devices) || body.devices.length < 1 || body.devices.length > 10) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const devices = body.devices.map((d) => ({
      category: md(d?.category), brand: md(d?.brand), model: md(d?.model), memory: md(d?.memory),
      price: Number.isFinite(Number(d?.price)) && Number(d.price) > 0 && Number(d.price) < 10_000_000 ? Math.round(Number(d.price)) : 0,
    }));
    const name = md(body.name), phone = md(body.phone, 40), tgUsername = md(body.tgUsername, 60), condition = md(body.condition, 300), wanted = md(body.wanted, 300);

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      console.error("Missing Telegram bot token or chat ID in environment variables.");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    let message = `♻️ *Новая заявка на Trade-In*\n\n`;
    
    let totalPrice = 0;
    let allPricesKnown = true;

    devices.forEach((dev, index) => {
      message += `📱 *Устройство ${index + 1}:*\n`;
      message += `Категория: ${dev.category}\n`;
      message += `Бренд: ${dev.brand}\n`;
      message += `Модель: ${dev.model}\n`;
      message += `Память: ${dev.memory}\n`;
      message += `Оценка: ${dev.price ? dev.price.toLocaleString() + " ₽" : "По запросу"}\n\n`;
      
      if (dev.price) {
        totalPrice += dev.price;
      } else {
        allPricesKnown = false;
      }
    });

    message += `💰 *Общая оценочная стоимость:* ${allPricesKnown && devices.length > 0 ? totalPrice.toLocaleString() + " ₽" : "Цена по запросу"}\n\n`;
    if (condition) message += `🔍 *Состояние:* ${condition}\n`;
    if (wanted) message += `🛒 *Хочет купить:* ${wanted}\n`;
    message += `\n`;
    message += `👤 *Имя:* ${name || "Не указано"}\n`;
    message += `📞 *Телефон:* ${phone || "Не указано"}\n`;
    message += `✈️ *Telegram:* ${tgUsername || "Не указано"}`;

    // Для обхода проблемы с IPv6 на некоторых VPS (частая причина ETIMEDOUT)
    const https = require('https');
    const httpsAgent = new https.Agent({ family: 4 });

    // Если всё равно будет ошибка (блокировка РКН на сервере), 
    // поменяйте 'api.telegram.org' на прокси, например 'api.tlgrm.app'
    await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      chat_id: chatId,
      text: message,
      parse_mode: "Markdown",
    }, { httpsAgent });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error sending message to Telegram:", error?.response?.data || error);
    return NextResponse.json({ error: "Failed to send request" }, { status: 500 });
  }
}
