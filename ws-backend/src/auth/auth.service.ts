import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma.service';
import * as argon2 from 'argon2';
import { JWT_REFRESH_SECRET } from 'src/config/const';
import { signAdminToken, USER_TOKEN_KIND } from './admin-token';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private readonly jwtService: JwtService, private jwt: JwtService
  ) { }

  async getTokens(userId: number, username: string) {
    const payload = { sub: userId, username, kind: USER_TOKEN_KIND };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: JWT_REFRESH_SECRET,
      expiresIn: '15m', // access token 15 daqiqa amal qiladi
    });

    const refreshToken = await this.jwt.signAsync(payload, {
      secret: JWT_REFRESH_SECRET,
      expiresIn: '7d', // refresh token 7 kun amal qiladi
    });

    return { accessToken, refreshToken };
  }

  async validateAdmin(username: string, password: string) {
    try {
      const admin = await this.prisma.admin.findUnique({
        where: {
          username: username,
        },
      });
      if (!admin) {
        return null;
      }
      const isPasswordValid = await argon2.verify(admin.password, password + "dsjkh82&(78");
      if (!isPasswordValid) {
        return null;
      }
      return admin;
    } catch (error) {
      console.log(error)
      throw error
    }
  }

  async loginAdmin(username: string, password: string) {
    try {
      const admin = await this.validateAdmin(username, password);
      if (!admin) {
        return null;
      }
      if (!admin.active) return null;
      return {
        access_token: signAdminToken(this.jwtService, admin),
        role: admin.role,
        name: admin.name || admin.username,
      };
    } catch (error) {
      console.log(error)
      return error.message
    }
  }
}
