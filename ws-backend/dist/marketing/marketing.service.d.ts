import { PrismaService } from 'src/prisma.service';
import { CampaignDto, PromoDto, PromoPatchDto } from './marketing.dto';
export declare class MarketingService {
    private prisma;
    constructor(prisma: PrismaService);
    promos(): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        limit: number;
        type: import(".prisma/client").$Enums.PromoType;
        used: number;
        code: string;
        value: number;
        minSum: number;
        until: Date | null;
        on: boolean;
    }[]>;
    createPromo(dto: PromoDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        limit: number;
        type: import(".prisma/client").$Enums.PromoType;
        used: number;
        code: string;
        value: number;
        minSum: number;
        until: Date | null;
        on: boolean;
    }>;
    updatePromo(id: string, dto: PromoPatchDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        limit: number;
        type: import(".prisma/client").$Enums.PromoType;
        used: number;
        code: string;
        value: number;
        minSum: number;
        until: Date | null;
        on: boolean;
    }>;
    removePromo(id: string): Promise<{
        ok: boolean;
    }>;
    checkPromo(codeRaw: string, sum: number): Promise<{
        ok: boolean;
        message: string;
    } | {
        ok: boolean;
        code: string;
        type: import(".prisma/client").$Enums.PromoType;
        value: number;
        discount: number;
    }>;
    redeemPromo(code: string, sum: number): Promise<any>;
    campaigns(): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        link: string;
        updatedAt: Date;
        title: string;
        from: Date | null;
        to: Date | null;
        on: boolean;
        text: string;
        place: import(".prisma/client").$Enums.CampaignPlace;
    }[]>;
    createCampaign(dto: CampaignDto): import(".prisma/client").Prisma.Prisma__CampaignClient<{
        id: string;
        createdAt: Date;
        link: string;
        updatedAt: Date;
        title: string;
        from: Date | null;
        to: Date | null;
        on: boolean;
        text: string;
        place: import(".prisma/client").$Enums.CampaignPlace;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    updateCampaign(id: string, dto: Partial<CampaignDto>): import(".prisma/client").Prisma.Prisma__CampaignClient<{
        id: string;
        createdAt: Date;
        link: string;
        updatedAt: Date;
        title: string;
        from: Date | null;
        to: Date | null;
        on: boolean;
        text: string;
        place: import(".prisma/client").$Enums.CampaignPlace;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    removeCampaign(id: string): Promise<{
        ok: boolean;
    }>;
    activeCampaigns(place?: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        link: string;
        updatedAt: Date;
        title: string;
        from: Date | null;
        to: Date | null;
        on: boolean;
        text: string;
        place: import(".prisma/client").$Enums.CampaignPlace;
    }[]>;
}
