import { JwtService } from '@nestjs/jwt';
export declare const ADMIN_TOKEN_KIND = "admin";
export declare const USER_TOKEN_KIND = "user";
export declare const adminSecret: () => string;
export declare const signAdminToken: (jwt: JwtService, admin: {
    id: string;
    username: string;
    role: string;
}, expiresIn?: string) => string;
export declare const verifyAdminToken: (jwt: JwtService, token: string) => Promise<{
    username: string;
    sub: string;
    role?: string;
}>;
export declare const isUserTokenPayload: (payload: any) => boolean;
