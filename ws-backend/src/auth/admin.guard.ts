import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from '../admin/admin.service';
import { verifyAdminToken } from './admin-token';

@Injectable()
export class AdminGuard implements CanActivate {
 constructor(
  private readonly jwtService: JwtService,
  private readonly adminService: AdminService
 ) { }

 async canActivate(context: ExecutionContext): Promise<boolean> {
  const request = context.switchToHttp().getRequest();
  const authHeader = request.headers.authorization;

  if (!authHeader) {
   return false;
  }

  const [, token] = authHeader.split(' ');

  if (!token) {
   return false;
  }

  try {
   const payload = await verifyAdminToken(this.jwtService, token);
   const admin = await this.adminService.findAdminByUsername(payload.username);

   if (admin && admin.active !== false) {
    request.admin = admin;
    return true;
   }
  } catch (error) {
   return false;
  }

  return false;
 }
}