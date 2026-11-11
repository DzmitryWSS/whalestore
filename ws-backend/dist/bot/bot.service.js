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
var OrderService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
const TelegramBot = require("node-telegram-bot-api");
const telegram_markdown_1 = require("../common/telegram-markdown");
let OrderService = OrderService_1 = class OrderService {
    getItemUnitPrice(item) {
        const simPrice = item?.selectedSimtype?.price;
        if (simPrice != null && simPrice !== '')
            return Number(simPrice) || 0;
        const variantPrice = item?.selectedVariant?.price;
        if (variantPrice != null && variantPrice !== '')
            return Number(variantPrice) || 0;
        const productPrice = item?.product?.price;
        return Number(productPrice) || 0;
    }
    constructor() {
        this.logger = new common_1.Logger(OrderService_1.name);
        this.logger.log('=== OrderService Telegram Initialization ===');
        const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
        this.chatId = process.env.TELEGRAM_CHAT_ID;
        this.logger.log(`TELEGRAM_BOT_TOKEN exists: ${!!telegramToken}`);
        this.logger.log(`TELEGRAM_CHAT_ID exists: ${!!this.chatId}`);
        if (!telegramToken) {
            this.logger.error('❌ TELEGRAM_BOT_TOKEN is missing in .env file!');
            return;
        }
        try {
            const baseApiUrl = process.env.TELEGRAM_API_URL || 'https://api.telegram.org';
            this.telegramBot = new TelegramBot(telegramToken, {
                polling: false,
                baseApiUrl,
                request: {
                    family: 4,
                    timeout: 30000,
                },
            });
            this.logger.log(`✅ Telegram bot initialized successfully (endpoint: ${baseApiUrl})`);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.error(`❌ Failed to initialize Telegram bot: ${message}`);
        }
    }
    async sendOrderConfirmation4(products, totalPrice, phone, address, fio, email) {
        this.logger.log('=== Sending Order Confirmation ===');
        try {
            await this.sendToTelegram(products, totalPrice, phone, address, fio, email);
        }
        catch (error) {
            this.logger.error('Xabar yuborishda xato:', error);
            throw error;
        }
    }
    async sendToTelegram(products, totalPrice, phone, address, fio, email) {
        this.logger.log('=== Sending to Telegram ===');
        if (!this.telegramBot) {
            this.logger.error('❌ Telegram bot is not initialized!');
            return;
        }
        if (!this.chatId) {
            this.logger.error('❌ Telegram chat ID is not set!');
            return;
        }
        const productList = products
            .map(item => {
            const unitPrice = this.getItemUnitPrice(item);
            const total = unitPrice * (Number(item.count) || 0);
            const variantInfo = item.variantInfo || {};
            const colorName = variantInfo.color ||
                item?.selectedColor?.name ||
                item.selectedVariant?.color?.name ||
                'Не указан';
            const hasDiagonal = variantInfo.diagonal || item.selectedVariant?.diagonal;
            const isSmartwatch = hasDiagonal || item.product?.category?.id == 6;
            let variantDetails = '';
            if (isSmartwatch) {
                const diagonal = variantInfo.diagonal ||
                    item.selectedVariant?.diagonal ||
                    'Не указан';
                const size = variantInfo.size ||
                    item.selectedVariant?.size ||
                    'Не указан';
                variantDetails = `   └ Диагональ: ${(0, telegram_markdown_1.md)(diagonal)}\n` +
                    `   └ Размер: ${(0, telegram_markdown_1.md)(size)}\n`;
            }
            else {
                const memory = variantInfo.memory ||
                    item.selectedVariant?.memory?.name ||
                    item.selectedVariant?.memoryId ||
                    'Не указан';
                const simType = variantInfo.simType ||
                    item.selectedSimtype?.simType?.name ||
                    item.selectedVariant?.simTypes?.[0]?.simType?.name ||
                    'Не указан';
                variantDetails = `   └ Память: ${(0, telegram_markdown_1.md)(memory)}\n` +
                    `   └ Тип SIM: ${(0, telegram_markdown_1.md)(simType)}\n`;
            }
            return ` *${(0, telegram_markdown_1.md)(item.product?.title || 'No title')}*\n` +
                `   └ Цвет: ${(0, telegram_markdown_1.md)(colorName)}\n` +
                variantDetails +
                `   └ Количество: ${(0, telegram_markdown_1.md)(item.count, 10)} x ${unitPrice.toLocaleString()} ₽ = ` +
                `${total.toLocaleString()} ₽`;
        })
            .join('\n\n');
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);
        const message = `
🛒 *НОВЫЙ ЗАКАЗ*

👤 *Клиент:* ${(0, telegram_markdown_1.md)(fio, 120)}
📞 *Телефон:* ${(0, telegram_markdown_1.md)(phone, 40)}
📍 *Адрес доставки:* ${(0, telegram_markdown_1.md)(address)}
📧 *Email:* ${(0, telegram_markdown_1.md)(email, 160)}

*Товары:*
${productList}

━━━━━━━━━━━━━━━━━━━━
💰 *Общая сумма:* ${(Number(totalPrice) || 0).toLocaleString()} ₽

⏰ Время заказа: ${formattedTime} (МСК)
`;
        try {
            this.logger.log(`Sending to chat ID: ${this.chatId}`);
            const result = await this.telegramBot.sendMessage(this.chatId, message, {
                parse_mode: 'Markdown',
                disable_web_page_preview: true
            });
            this.logger.log('✅ Telegram xabari yuborildi');
            this.logger.log(`Message ID: ${result.message_id}`);
            return result;
        }
        catch (error) {
            this.logger.error('❌ Telegram xabar yuborishda xato:');
            this.logger.error(`Error: ${error.message}`);
            if (error.response?.body?.parameters?.migrate_to_chat_id) {
                const newChatId = error.response.body.parameters.migrate_to_chat_id;
                this.logger.warn(`⚠️ Guruh yana yangi ID ga o'tkazilgan: ${newChatId}`);
                this.logger.warn(`Iltimos, .env faylingizni yangilang: TELEGRAM_CHAT_ID=${newChatId}`);
            }
            throw error;
        }
    }
    async sendTelegram(data) {
        if (!this.telegramBot || !this.chatId)
            return;
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);
        const message = `
📩 *Новая заявка с сайта*
👤 Имя: ${(0, telegram_markdown_1.md)(data.name, 120)}
📞 Телефон: ${(0, telegram_markdown_1.md)(data.phone, 40)}
✅ Согласие на обработку данных: ${data.consent ? 'Да' : 'Нет'}
⏰ Время: ${formattedTime} (МСК)
    `;
        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
        });
        this.logger.log('✅ Telegram message sent');
    }
    async sendTradeInRequest(data) {
        if (!this.telegramBot || !this.chatId) {
            this.logger.error('Telegram bot not initialized');
            return;
        }
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);
        const message = `
🔄 *НОВАЯ ЗАЯВКА TRADE-IN*

👤 *Имя:* ${(0, telegram_markdown_1.md)(data.name, 120)}
📞 *Телефон:* ${(0, telegram_markdown_1.md)(data.phone, 40)}
✈️ *Telegram:* ${(0, telegram_markdown_1.md)(data.tgUsername, 60) || 'Не указан'}
📱 *Старое устройство:* ${(0, telegram_markdown_1.md)(data.oldDevice) || 'Не указано'}

🛍️ *Интересует товар:* 
   ${(0, telegram_markdown_1.md)(data.productTitle) || 'Не указан'}

✅ *Согласие на обработку данных:* Да

⏰ *Время заявки:* ${formattedTime} (МСК)
`;
        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
            disable_web_page_preview: true,
        });
        this.logger.log('✅ Trade-in request sent to Telegram');
    }
    async sendRepairRequestToTelegram(data) {
        if (!this.telegramBot || !this.chatId)
            return;
        const servicedText = data.previouslyServiced === 'yes' ? 'Да' : data.previouslyServiced === 'no' ? 'Нет' : 'Не указано';
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);
        const message = `
🛠 *Заявка на ремонт (с сайта)*

👤 *Имя:* ${(0, telegram_markdown_1.md)(data.name, 120)}
📞 *Телефон:* ${(0, telegram_markdown_1.md)(data.phone, 40)}

📱 *Модель:* ${(0, telegram_markdown_1.md)(data.model)}
📝 *Проблема:* ${(0, telegram_markdown_1.md)(data.problem, 1000)}

🔁 *Ранее в сервис:* ${servicedText}
✅ *Согласие:* ${data.agreeToPrivacy ? 'Да' : 'Нет'}

⏰ *Время:* ${formattedTime} (МСК)
`;
        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
            disable_web_page_preview: true,
        });
        this.logger.log('✅ Repair request Telegram message sent');
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = OrderService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], OrderService);
//# sourceMappingURL=bot.service.js.map