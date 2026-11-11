import { PrismaService } from 'src/prisma.service';
import { SettingsService } from 'src/settings/settings.service';
declare class BulkPriceDto {
    category?: string;
    brandId?: number;
    value: number;
    unit: 'pct' | 'rub';
    preview?: boolean;
}
export declare class PricingController {
    private prisma;
    private settings;
    constructor(prisma: PrismaService, settings: SettingsService);
    bulk(dto: BulkPriceDto): Promise<{
        count: number;
        sample: {
            id: string;
            from: number;
            to: number;
        }[];
    }>;
}
export {};
