import { Injectable, Logger } from '@nestjs/common';
import * as TelegramBot from 'node-telegram-bot-api';
import * as https from 'https';
import { CoursePickerDto, HelpDto, RepairRequestDto, TradeInDto } from 'src/product/dto/create-product.dto';
import { md } from 'src/common/telegram-markdown';

@Injectable()
export class OrderService2 {
    private telegramBot: TelegramBot;
    private readonly logger = new Logger(OrderService2.name);
    private chatId: string;

    private getItemUnitPrice(item: any): number {
        // 1) Agar simtype tanlangan bo'lsa — shuni olamiz (smartphone/planshetda to'g'ri)
        const simPrice = item?.selectedSimtype?.price;
        if (simPrice != null && simPrice !== '') return Number(simPrice) || 0;

        // 2) Aks holda variant price
        const variantPrice = item?.selectedVariant?.price;
        if (variantPrice != null && variantPrice !== '') return Number(variantPrice) || 0;

        // 3) fallback: product price (aksessuarlar uchun)
        const productPrice = item?.product?.price;
        return Number(productPrice) || 0;
    }



    constructor() {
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
            const baseApiUrl =
                process.env.TELEGRAM_API_URL || 'https://api.telegram.org';

            this.telegramBot = new TelegramBot(telegramToken, {
                polling: false,
                baseApiUrl,
                request: {
                    family: 4,
                    timeout: 30000,
                },
            } as any);

            this.logger.log(
                `✅ Telegram bot initialized successfully (endpoint: ${baseApiUrl})`,
            );
        } catch (error) {
            const message =
                error instanceof Error ? error.message : String(error);

            this.logger.error(
                `❌ Failed to initialize Telegram bot: ${message}`,
            );
        }
    }


    async sendTelegram(data: HelpDto) {
        if (!this.telegramBot || !this.chatId) return;

        const message = `
📩 *Новая заявка с сайта*
👤 Имя: ${md(data.name, 120)}
📞 Телефон: ${md(data.phone, 40)}
✅ Согласие на обработку данных: ${data.consent ? 'Да' : 'Нет'}
    `;

        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
        });

        this.logger.log('✅ Telegram message sent');
    }

    async sendCoursePicker(data: CoursePickerDto) {

        if (!this.telegramBot || !this.chatId) return;

        const message = `
📩 *Новая заявка на подбор курса*
👤 Имя: ${md(data.name, 120)}
📞 Телефон: ${md(data.phone, 40)}
✅ Согласие на обработку данных: ${data.consent ? 'Да' : 'Нет'}
  `;

        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
        });

        this.logger.log('✅ Course picker message sent');
    }
}
