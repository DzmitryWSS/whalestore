import { Injectable, Logger } from '@nestjs/common';
import * as TelegramBot from 'node-telegram-bot-api';
import * as https from 'https';
import { HelpDto, RepairRequestDto, TradeInDto } from 'src/product/dto/create-product.dto';
import { md } from 'src/common/telegram-markdown';

@Injectable()
export class OrderService {
    private telegramBot: TelegramBot;
    private readonly logger = new Logger(OrderService.name);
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

        const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
        this.chatId = process.env.TELEGRAM_CHAT_ID;

        this.logger.log(`TELEGRAM_BOT_TOKEN exists: ${!!telegramToken}`);
        this.logger.log(`TELEGRAM_CHAT_ID exists: ${!!this.chatId}`);

        if (!telegramToken) {
            this.logger.error('❌ TELEGRAM_BOT_TOKEN is missing in .env file!');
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


    async sendOrderConfirmation4(
        products: { count: number; product: any, selectedVariant?: any }[],
        totalPrice: number,
        phone: string,
        address: string,
        fio: string,
        email: string,

    ) {
        this.logger.log('=== Sending Order Confirmation ===');

        try {
            // Telegram guruhga yuborish
            await this.sendToTelegram(products, totalPrice, phone, address, fio, email);

        } catch (error) {
            this.logger.error('Xabar yuborishda xato:', error);
            throw error;
        }
    }

    private async sendToTelegram(
        products: {
            count: number;
            product: any;
            selectedVariant?: any;
            selectedColor?: any;
            selectedSimtype?: any;
            variantInfo?: {
                memory?: string;
                color?: string;
                diagonal?: string;
                size?: string;
                simType?: string;
            }
        }[],
        totalPrice: number,
        phone: string,
        address: string,
        fio: string,
        email: string,
    ) {
        this.logger.log('=== Sending to Telegram ===');

        if (!this.telegramBot) {
            this.logger.error('❌ Telegram bot is not initialized!');
            return;
        }

        if (!this.chatId) {
            this.logger.error('❌ Telegram chat ID is not set!');
            return;
        }

        // Telegram uchun formatdagi matn
        const productList = products
            .map(item => {
                const unitPrice = this.getItemUnitPrice(item);
                const total = unitPrice * (Number(item.count) || 0);


                // variantInfo yoki eski variant ma'lumotlaridan foydalanish
                const variantInfo = item.variantInfo || {};

                // Color ni olish: avval variantInfo, keyin selectedColor
                const colorName = variantInfo.color ||
                    item?.selectedColor?.name ||
                    item.selectedVariant?.color?.name ||
                    'Не указан';

                // Smartwatch yoki yo'qligini tekshirish
                const hasDiagonal = variantInfo.diagonal || item.selectedVariant?.diagonal;
                const isSmartwatch = hasDiagonal || item.product?.category?.id == 6;

                let variantDetails = '';

                if (isSmartwatch) {
                    // Smartwatch uchun: diagonal va size
                    const diagonal = variantInfo.diagonal ||
                        item.selectedVariant?.diagonal ||
                        'Не указан';
                    const size = variantInfo.size ||
                        item.selectedVariant?.size ||
                        'Не указан';
                    variantDetails = `   └ Диагональ: ${md(diagonal)}\n` +
                        `   └ Размер: ${md(size)}\n`;
                } else {
                    // Boshqa mahsulotlar uchun: memory va simType
                    const memory = variantInfo.memory ||
                        item.selectedVariant?.memory?.name ||
                        item.selectedVariant?.memoryId ||
                        'Не указан';
                    const simType = variantInfo.simType ||
                        item.selectedSimtype?.simType?.name ||
                        item.selectedVariant?.simTypes?.[0]?.simType?.name ||
                        'Не указан';
                    variantDetails = `   └ Память: ${md(memory)}\n` +
                        `   └ Тип SIM: ${md(simType)}\n`;
                }

                return ` *${md(item.product?.title || 'No title')}*\n` +
                    `   └ Цвет: ${md(colorName)}\n` +
                    variantDetails +
                    `   └ Количество: ${md(item.count, 10)} x ${unitPrice.toLocaleString()} ₽ = ` +
                    `${total.toLocaleString()} ₽`;
            })
            .join('\n\n');

        // Moskva vaqti (UTC+3)
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);

        const message = `
🛒 *НОВЫЙ ЗАКАЗ*

👤 *Клиент:* ${md(fio, 120)}
📞 *Телефон:* ${md(phone, 40)}
📍 *Адрес доставки:* ${md(address)}
📧 *Email:* ${md(email, 160)}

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
        } catch (error) {
            this.logger.error('❌ Telegram xabar yuborishda xato:');
            this.logger.error(`Error: ${error.message}`);

            // Agar yana migratsiya bo'lsa
            if (error.response?.body?.parameters?.migrate_to_chat_id) {
                const newChatId = error.response.body.parameters.migrate_to_chat_id;
                this.logger.warn(`⚠️ Guruh yana yangi ID ga o'tkazilgan: ${newChatId}`);
                this.logger.warn(`Iltimos, .env faylingizni yangilang: TELEGRAM_CHAT_ID=${newChatId}`);
            }

            throw error;
        }
    }


    async sendTelegram(data: HelpDto) {
        if (!this.telegramBot || !this.chatId) return;

        // Moskva vaqti (UTC+3)
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);

        const message = `
📩 *Новая заявка с сайта*
👤 Имя: ${md(data.name, 120)}
📞 Телефон: ${md(data.phone, 40)}
✅ Согласие на обработку данных: ${data.consent ? 'Да' : 'Нет'}
⏰ Время: ${formattedTime} (МСК)
    `;

        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
        });

        this.logger.log('✅ Telegram message sent');
    }


    async sendTradeInRequest(data: TradeInDto) {
        if (!this.telegramBot || !this.chatId) {
            this.logger.error('Telegram bot not initialized');
            return;
        }

        // Moskva vaqti (UTC+3)
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);

        const message = `
🔄 *НОВАЯ ЗАЯВКА TRADE-IN*

👤 *Имя:* ${md(data.name, 120)}
📞 *Телефон:* ${md(data.phone, 40)}
✈️ *Telegram:* ${md(data.tgUsername, 60) || 'Не указан'}
📱 *Старое устройство:* ${md(data.oldDevice) || 'Не указано'}

🛍️ *Интересует товар:* 
   ${md(data.productTitle) || 'Не указан'}

✅ *Согласие на обработку данных:* Да

⏰ *Время заявки:* ${formattedTime} (МСК)
`;

        await this.telegramBot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
            disable_web_page_preview: true,
        });

        this.logger.log('✅ Trade-in request sent to Telegram');
    }



    async sendRepairRequestToTelegram(data: RepairRequestDto) {
        if (!this.telegramBot || !this.chatId) return;

        const servicedText =
            data.previouslyServiced === 'yes' ? 'Да' : data.previouslyServiced === 'no' ? 'Нет' : 'Не указано';

        // Moskva vaqti (UTC+3)
        const now = new Date();
        const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const formattedTime = moscowTime.toISOString().replace('T', ' ').slice(0, 19);

        const message = `
🛠 *Заявка на ремонт (с сайта)*

👤 *Имя:* ${md(data.name, 120)}
📞 *Телефон:* ${md(data.phone, 40)}

📱 *Модель:* ${md(data.model)}
📝 *Проблема:* ${md(data.problem, 1000)}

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

}