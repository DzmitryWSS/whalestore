import { Response } from 'express';
import { PrismaService } from 'src/prisma.service';
import { SettingsService } from 'src/settings/settings.service';
export declare class ExportsController {
    private prisma;
    private settings;
    constructor(prisma: PrismaService, settings: SettingsService);
    private avitoItems;
    avito(res: Response): Promise<void>;
    avitoRun(): Promise<{
        count: number;
        last: any;
    }>;
    ybCheck(): Promise<{
        total: number;
        dropPct: number;
        maxPricePct: number;
        blocked: boolean;
        message: string;
        published: boolean;
    }>;
}
