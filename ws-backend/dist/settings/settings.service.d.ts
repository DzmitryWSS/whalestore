import { PrismaService } from 'src/prisma.service';
export declare class SettingsService {
    private prisma;
    private cache;
    constructor(prisma: PrismaService);
    get<T = any>(key: string, fallback?: T): Promise<T>;
    set(key: string, value: any, by?: string): Promise<import("@prisma/client/runtime/library").JsonValue>;
    publicAll(): Promise<Record<string, any>>;
}
