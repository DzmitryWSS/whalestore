import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from '../admin/admin.service';
export declare class AdminGuard implements CanActivate {
    private readonly jwtService;
    private readonly adminService;
    constructor(jwtService: JwtService, adminService: AdminService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
