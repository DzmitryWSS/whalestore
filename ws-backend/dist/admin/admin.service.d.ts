import { CreateAdminDto } from './dto/create-admin.dto';
import { PrismaService } from 'src/prisma.service';
export declare class AdminService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createAdminDto: CreateAdminDto): Promise<{
        username: string;
        role: import(".prisma/client").$Enums.AdminRole;
        id: string;
        password: string;
        name: string | null;
        active: boolean;
        createdAt: Date;
    }>;
    findAdminByUsername(username: string): Promise<{
        username: string;
        role: import(".prisma/client").$Enums.AdminRole;
        id: string;
        password: string;
        name: string | null;
        active: boolean;
        createdAt: Date;
    }>;
}
