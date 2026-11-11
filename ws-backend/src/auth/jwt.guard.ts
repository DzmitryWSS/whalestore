import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";
import { JWT_REFRESH_SECRET } from "src/config/const";

@Injectable()
export class JwtGuard implements CanActivate {
   constructor(private jwt: JwtService) { }

   async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest<Request>();
      const token = req.cookies['access_token'];
      if (!token) throw new UnauthorizedException();

      try {
         const payload = await this.jwt.verifyAsync(token, {
            secret: JWT_REFRESH_SECRET,
         });
         req['user'] = payload;
         return true;
      } catch {
         throw new UnauthorizedException('Token expired or invalid');
      }
   }
}
