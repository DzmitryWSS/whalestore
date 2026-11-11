import { CampaignDto, PromoCheckDto, PromoDto, PromoPatchDto } from './marketing.dto';
import { MarketingService } from './marketing.service';
export declare class PromoController {
    private m;
    constructor(m: MarketingService);
    check(dto: PromoCheckDto): Promise<{
        ok: boolean;
        message: string;
    } | {
        ok: boolean;
        code: string;
        type: import(".prisma/client").$Enums.PromoType;
        value: number;
        discount: number;
    }>;
    list(): import(".prisma/client").Prisma.PrismaPromise<{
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
    create(dto: PromoDto): Promise<{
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
    update(id: string, dto: PromoPatchDto): Promise<{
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
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
export declare class CampaignController {
    private m;
    constructor(m: MarketingService);
    active(place?: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    list(): import(".prisma/client").Prisma.PrismaPromise<{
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
    create(dto: CampaignDto): import(".prisma/client").Prisma.Prisma__CampaignClient<{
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
    update(id: string, dto: Partial<CampaignDto>): import(".prisma/client").Prisma.Prisma__CampaignClient<{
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
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
