import { Controller, Post, Body, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { isUserTokenPayload } from './admin-token';
import { RateLimit, RateLimitGuard } from 'src/common/rate-limit';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService, private jwt: JwtService, private userService: UsersService) { }

  @Post('refresh')
  async refresh(@Req() req, @Res({ passthrough: true }) res: Response) {
    const refreshToken = (req.cookies?.refresh_token || '').trim();
    if (!refreshToken) {
      throw new UnauthorizedException('No refresh token')
    }
    try {
      const payload = await this.jwt.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET, // shu secret mos bo‘lishi shart
      });


      if (!isUserTokenPayload(payload)) throw new UnauthorizedException('Invalid refresh token')

      // 🔑 yangi tokenlarni yaratamiz
      const { accessToken, refreshToken: newRefreshToken } =
        await this.authService.getTokens(payload.sub, payload.username)

      // access_tokenni cookie ga yozamiz
      res.cookie('access_token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 15 * 60 * 1000, // 15 min
      })

      // refresh_tokenni yangilab cookie ga yozamiz
      res.cookie('refresh_token', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 kun
      })

      // foydalanuvchini qaytaramiz
      const user = await this.userService.findUserById(payload.sub)
      return user
    } catch (err) {
      throw new UnauthorizedException('Invalid refresh token')
    }
  }





  @UseGuards(RateLimitGuard)
  @RateLimit({ name: 'admin-login-ip', limit: 20, windowSec: 600, by: 'ip' }, { name: 'admin-login-user', limit: 30, windowSec: 600, by: { body: 'username' } })
  @Post('login-admin')
  async loginAdmin(
    @Body() body: { username: string; password: string },
  ) {
    const result = await this.authService.loginAdmin(body.username, body.password);
    return result
  }
}
