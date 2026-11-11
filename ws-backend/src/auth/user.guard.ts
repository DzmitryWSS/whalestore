import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JWT_REFRESH_SECRET } from 'src/config/const';
import { UsersService } from 'src/users/users.service';
import { isUserTokenPayload } from './admin-token';

@Injectable()
export class UserGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UsersService
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // 🍪 Cookie’dan token olish
    const token = request.cookies['access_token'];
    if (!token) {
      throw new UnauthorizedException('No access token');
    }

    try {
      const payload = this.jwtService.verify(token, { secret: JWT_REFRESH_SECRET });
      // an admin token is not a site-user token, whatever the key
      if (!isUserTokenPayload(payload)) throw new UnauthorizedException('Token expired or invalid');

      const user = await this.userService.findUserById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      request.user = { sub: user.id, username: user.email };
      return true;
    } catch (error) {
      console.log('JWT Error:', error.message);
      throw new UnauthorizedException('Token expired or invalid');
    }
  }
}
