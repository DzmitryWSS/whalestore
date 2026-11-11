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
var OrderService2_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService2 = void 0;
const common_1 = require("@nestjs/common");
const TelegramBot = require("node-telegram-bot-api");
const telegram_markdown_1 = require("../common/telegram-markdown");
let OrderService2 = OrderService2_1 = class OrderService2 {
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
        this.logger = new common_1.Logger(OrderService2_1.name);
        this.logger.log('=== OrderService Telegram Initialization ===');
        const telegramToken = process.env.TELEGRAM_BOT_TOKEN2;
        this.chatId = process.env.TELEGRAM_CHAT_ID2;
        this.logger.log(`TELEGRAM_BOT_TOKEN2 exists: ${!!telegramToken}`);
        this.logger.log(`TELEGRAM_CHAT_ID2 exists: ${!!this.chatId}`);
        if (!telegramToken) {
            this.logger.error('❌ TELEGRAM_BOT_TOKEN2 is missing in .env file!');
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
    async sendTelegram(data) {
        if (!this.telegramBot || !this.chatId)
            return;
        const message = `
📩 *Новая заявка с сайта*
👤 Имя: ${(0, telegram_markdown_1.md)(data.name, 120)}
📞 Телефон: ${(0, telegram_markdown_1.md)(data.phone, 40)}
✅ Согласие на обработку данных: ${data.consent ? 'Да' : 'Нет'}
    `;
        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
        });
        this.logger.log('✅ Telegram message sent');
    }
    async sendCoursePicker(data) {
        if (!this.telegramBot || !this.chatId)
            return;
        const message = `
📩 *Новая заявка на подбор курса*
👤 Имя: ${(0, telegram_markdown_1.md)(data.name, 120)}
📞 Телефон: ${(0, telegram_markdown_1.md)(data.phone, 40)}
✅ Согласие на обработку данных: ${data.consent ? 'Да' : 'Нет'}
  `;
        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
        });
        this.logger.log('✅ Course picker message sent');
    }
};
exports.OrderService2 = OrderService2;
exports.OrderService2 = OrderService2 = OrderService2_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], OrderService2);
//# sourceMappingURL=bot2.service.js.map