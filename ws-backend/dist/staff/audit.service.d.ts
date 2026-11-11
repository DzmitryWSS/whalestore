import { PrismaService } from 'src/prisma.service';
export declare class AuditService {
    private prisma;
    constructor(prisma: PrismaService);
    log(user: string, section: string, message: string): Promise<void>;
    list(q?: string, take?: number): import(".prisma/client").Prisma.PrismaPromise<{
        user: string;
        id: string;
        createdAt: Date;
        section: string;
        message: string;
    }[]>;
}
