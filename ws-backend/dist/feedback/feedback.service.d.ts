import { PrismaService } from 'src/prisma.service';
import { LeadService } from 'src/lead/lead.service';
import { ModerateDto, QuestionDto, ReviewDto, WatchDto } from './feedback.dto';
export declare class FeedbackService {
    private prisma;
    private leads;
    private hits;
    constructor(prisma: PrismaService, leads: LeadService);
    private limit;
    createReview(dto: ReviewDto, ip: string): Promise<{
        ok: boolean;
        message?: undefined;
    } | {
        ok: boolean;
        message: string;
    }>;
    publishedReviews(slug?: string, take?: number): import(".prisma/client").Prisma.PrismaPromise<{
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
    reviews(status?: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    moderateReview(id: string, dto: ModerateDto): import(".prisma/client").Prisma.Prisma__ReviewClient<{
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
    removeReview(id: string): Promise<{
        ok: boolean;
    }>;
    createQuestion(dto: QuestionDto, ip: string): Promise<{
        ok: boolean;
        message?: undefined;
    } | {
        ok: boolean;
        message: string;
    }>;
    publishedQuestions(slug?: string, take?: number): import(".prisma/client").Prisma.PrismaPromise<{
        question: string;
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        answer: string;
    }[]>;
    questions(status?: string): import(".prisma/client").Prisma.PrismaPromise<{
        question: string;
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        answer: string;
    }[]>;
    moderateQuestion(id: string, dto: ModerateDto): import(".prisma/client").Prisma.Prisma__QuestionClient<{
        question: string;
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ModerationStatus;
        productName: string;
        productSlug: string | null;
        answer: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    removeQuestion(id: string): Promise<{
        ok: boolean;
    }>;
    createWatch(dto: WatchDto, ip: string): Promise<{
        ok: boolean;
        message?: undefined;
    } | {
        ok: boolean;
        message: string;
    }>;
    watches(done?: string): import(".prisma/client").Prisma.PrismaPromise<{
        kind: import(".prisma/client").$Enums.WatchKind;
        id: string;
        createdAt: Date;
        phone: string;
        productName: string;
        productSlug: string | null;
        variant: string;
        done: boolean;
    }[]>;
    setWatchDone(id: string, done: boolean): import(".prisma/client").Prisma.Prisma__WatchSubClient<{
        kind: import(".prisma/client").$Enums.WatchKind;
        id: string;
        createdAt: Date;
        phone: string;
        productName: string;
        productSlug: string | null;
        variant: string;
        done: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    removeWatch(id: string): Promise<{
        ok: boolean;
    }>;
}
