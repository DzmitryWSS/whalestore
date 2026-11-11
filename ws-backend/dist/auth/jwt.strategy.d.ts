import { AdminService } from '../admin/admin.service';
import { JwtPayload } from './jwt-payload.interface';
declare const JwtStrategy_base: new (...args: any) => any;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly adminService;
    constructor(adminService: AdminService);
    validate(payload: JwtPayload): Promise<{
        username: string;
        role: import(".prisma/client").$Enums.AdminRole;
        id: string;
        password: string;
        name: string | null;
        active: boolean;
        createdAt: Date;
    }>;
}
export {};
