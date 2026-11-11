import { ModerateDto, QuestionDto, ReviewDto, WatchDto, WatchPatchDto } from './feedback.dto';
import { FeedbackService } from './feedback.service';
export declare class ReviewController {
    private f;
    constructor(f: FeedbackService);
    published(slug?: string, limit?: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        rating: number;
        text: string;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        author: string;
        reply: string;
    }[]>;
    create(dto: ReviewDto, req: any): Promise<{
        ok: boolean;
        message?: undefined;
    } | {
        ok: boolean;
        message: string;
    }>;
    all(status?: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        rating: number;
        text: string;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        author: string;
        reply: string;
    }[]>;
    moderate(id: string, dto: ModerateDto): import(".prisma/client").Prisma.Prisma__ReviewClient<{
        id: string;
        createdAt: Date;
        rating: number;
        text: string;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        author: string;
        reply: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
export declare class QuestionController {
    private f;
    constructor(f: FeedbackService);
    published(slug?: string, limit?: string): import(".prisma/client").Prisma.PrismaPromise<{
        question: string;
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        answer: string;
    }[]>;
    create(dto: QuestionDto, req: any): Promise<{
        ok: boolean;
        message?: undefined;
    } | {
        ok: boolean;
        message: string;
    }>;
    all(status?: string): import(".prisma/client").Prisma.PrismaPromise<{
        question: string;
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        answer: string;
    }[]>;
    moderate(id: string, dto: ModerateDto): import(".prisma/client").Prisma.Prisma__QuestionClient<{
        question: string;
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        answer: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
export declare class WatchController {
    private f;
    constructor(f: FeedbackService);
    create(dto: WatchDto, req: any): Promise<{
        ok: boolean;
        message?: undefined;
    } | {
        ok: boolean;
        message: string;
    }>;
    list(done?: string): import(".prisma/client").Prisma.PrismaPromise<{
        kind: import(".prisma/client").$Enums.WatchKind;
        id: string;
        createdAt: Date;
        phone: string;
        productName: string;
        productSlug: string | null;
        variant: string;
        done: boolean;
    }[]>;
    done(id: string, dto: WatchPatchDto): import(".prisma/client").Prisma.Prisma__WatchSubClient<{
        kind: import(".prisma/client").$Enums.WatchKind;
        id: string;
        createdAt: Date;
        phone: string;
        productName: string;
        productSlug: string | null;
        variant: string;
        done: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
