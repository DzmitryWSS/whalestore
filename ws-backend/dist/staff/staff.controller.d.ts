import { PrismaService } from 'src/prisma.service';
import { AuditService } from './audit.service';
declare class CreateStaffDto {
    name: string;
    username: string;
    password: string;
    role: 'OWNER' | 'MANAGER' | 'CONTENT';
}
declare class UpdateStaffDto {
    name?: string;
    role?: 'OWNER' | 'MANAGER' | 'CONTENT';
    active?: boolean;
    password?: string;
}
export declare class StaffController {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    me(req: any): {
        sections: string | string[];
        id: any;
        name: any;
        username: any;
        role: any;
        active: any;
        createdAt: any;
    };
    names(): Promise<string[]>;
    list(): Promise<{
        id: any;
        name: any;
        username: any;
        role: any;
        active: any;
        createdAt: any;
    }[]>;
    create(dto: CreateStaffDto): Promise<{
        id: any;
        name: any;
        username: any;
        role: any;
        active: any;
        createdAt: any;
    }>;
    update(id: string, dto: UpdateStaffDto, req: any): Promise<{
        id: any;
        name: any;
        username: any;
        role: any;
        active: any;
        createdAt: any;
    }>;
    remove(id: string, req: any): Promise<{
        ok: boolean;
    }>;
    journal(q?: string, limit?: string): import(".prisma/client").Prisma.PrismaPromise<{
        user: string;
        id: string;
        createdAt: Date;
        section: string;
        message: string;
    }[]>;
}
export {};
