import { HelpDto, RepairRequestDto, TradeInDto } from 'src/product/dto/create-product.dto';
export declare class OrderService {
    private telegramBot;
    private readonly logger;
    private chatId;
    private getItemUnitPrice;
    constructor();
    sendOrderConfirmation4(products: {
        count: number;
        product: any;
        selectedVariant?: any;
    }[], totalPrice: number, phone: string, address: string, fio: string, email: string): Promise<void>;
    private sendToTelegram;
    sendTelegram(data: HelpDto): Promise<void>;
    sendTradeInRequest(data: TradeInDto): Promise<void>;
    sendRepairRequestToTelegram(data: RepairRequestDto): Promise<void>;
}
