import { PrismaService } from 'src/prisma.service';
import { SettingsService } from 'src/settings/settings.service';
import { LeadTelegramService } from 'src/lead/lead-telegram.service';
declare class ParseDto {
    text: string;
}
declare class ApplyItem {
    variantId: string;
    simId?: string;
    price: number;
}
declare class ApplyDto {
    items: ApplyItem[];
    markOut?: string[];
}
export declare class PricelistController {
    private prisma;
    private settings;
    private tg;
    constructor(prisma: PrismaService, settings: SettingsService, tg: LeadTelegramService);
    private catalog;
    parse(dto: ParseDto): Promise<{
        rows: import("./pricelist.parser").PLRow[];
        missing: string[];
    }>;
    apply(dto: ApplyDto): Promise<{
        changed: number;
        markedOut: number;
    }>;
    connect(): Promise<{
        ok: boolean;
    }>;
}
export {};
