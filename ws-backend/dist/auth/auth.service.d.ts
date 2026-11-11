import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma.service';
export declare class AuthService {
    private prisma;
    private readonly jwtService;
    private jwt;
    constructor(prisma: PrismaService, jwtService: JwtService, jwt: JwtService);
    getTokens(userId: number, username: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    validateAdmin(username: string, password: string): Promise<{
        username: string;
        role: import(".prisma/client").$Enums.AdminRole;
        id: string;
        password: string;
        name: string | null;
        active: boolean;
        createdAt: Date;
    }>;
    loginAdmin(username: string, password: string): Promise<any>;
}
