import { CoursePickerDto, HelpDto } from 'src/product/dto/create-product.dto';
export declare class OrderService2 {
    private telegramBot;
    private readonly logger;
    private chatId;
    private getItemUnitPrice;
    constructor();
    sendTelegram(data: HelpDto): Promise<void>;
    sendCoursePicker(data: CoursePickerDto): Promise<void>;
}
