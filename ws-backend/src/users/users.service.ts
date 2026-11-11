import { HttpException, Injectable } from '@nestjs/common';
import { USER_TOKEN_KIND } from 'src/auth/admin-token';
import { CreateUserDto, LoginDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService, FileType } from 'src/file/file.service';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService, private readonly fileService: FileService, private readonly jwtService: JwtService) { }


  async create(res: Response, createUserDto: CreateUserDto, avatar: any) {
    try {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: createUserDto.email },
      });

      if (existingUser) {
        throw new HttpException("Пользователь с таким email уже существует", 400);
      }

      let avatarPath: string | null = null;
      if (avatar) {
        avatarPath = await this.fileService.createFile(FileType.IMAGE, avatar);
      }
      const hashedPassword = await argon2.hash(createUserDto.password);
      const user = await this.prisma.user.create({
        data: {
          ...createUserDto,
          avatar: avatarPath ? avatarPath : null,
          password: hashedPassword,
        },
      });

      const { password, ...userWithoutPassword } = user;

      const payload = { sub: user.id, username: user.email, kind: USER_TOKEN_KIND };

      const accessToken = this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '15m',
      });

      const refreshToken = this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      });

      // 🍪 cookie orqali yuborish
      res.cookie('access_token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 15 * 60 * 1000, // 15 min
      });

      res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 kun
      });
      return userWithoutPassword;
    } catch (error) {
      console.log(error)
      throw new HttpException(
        error.message || 'Ошибка при создании пользователя',
        error.status || 500,
      );
    }
  }

  async login(res: Response, { email, password }: LoginDto) {
    try {
      // 1️⃣ Foydalanuvchini topish
      const user = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: email },
          ],
        },
      });

      if (!user) {
        throw new HttpException('Пользователь не найден', 404);
      }

      // 2️⃣ Password tekshirish
      const { password: hashedPassword, ...userWithoutPassword } = user;
      const isValid = await argon2.verify(hashedPassword, password);
      if (!isValid) {
        throw new HttpException('Неверный пароль', 400);
      }

      // 3️⃣ JWT payload yaratish
      const payload = { sub: user.id, username: user.email, kind: USER_TOKEN_KIND };

      const accessToken = this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '15m',
      });

      const refreshToken = this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      });

      // 🍪 cookie orqali yuborish
      res.cookie('access_token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 15 * 60 * 1000, // 15 second
      });

      res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 kun
      });
      return userWithoutPassword;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при входе пользователя',
        error.status || 500,
      );
    }
  }

  async findAll() {
    try {
      const users = await this.prisma.user.findMany({
        select: {
          avatar: true,
          createdAt: true,
          email: true,
          firstName: true,
          id: true,
          lastName: true,
          phone: true,
          updatedAt: true,
        }
      });

      return users;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении пользователей',
        error.status || 500,
      );
    }
  }

  async resetPassword(emailOrUsername: string) {
    try {
      const user = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: emailOrUsername },
          ],
        },
      });

      if (!user) {
        throw new HttpException('Пользователь не найден', 404);
      }

      const newPassword = Math.random().toString(36).slice(2, 10);

      const hashedPassword = await argon2.hash(newPassword);

      await this.prisma.user.update({
        where: { email: user.email },
        data: {
          password: hashedPassword,
        },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении пользователей',
        error.status || 500,
      );
    }
  }

  async findOne(id: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
      });
      if (!user) {
        throw new HttpException('Bunday foydalanuvchi topilmadi', 404);
      }
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении пользователя',
        error.status || 500,
      );
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto, avatar: any) {
    try {
      const oldData = await this.prisma.user.findUnique({
        where: { id },
      })
      let avatarPath: string | null = null;
      if (avatar) {
        avatarPath = await this.fileService.createFile(FileType.IMAGE, avatar);
      }

      const newPassword = updateUserDto.password;
      if (newPassword) {
        const hashedPassword = await argon2.hash(newPassword);
        updateUserDto.password = hashedPassword;
      }

      const user = await this.prisma.user.update({
        where: { id },
        data: {
          ...updateUserDto,
          avatar: oldData.avatar,
          password: updateUserDto.password ? newPassword : oldData.password,
        },
      });

      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении пользователя',
        error.status || 500,
      );
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.user.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении пользователя',
        error.status || 500,
      );
    }
  }

  async findUserById(id: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
      });
      return user;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении пользователя',
        error.status || 500,
      );
    }
  }

  async changeAvatar(avatar: any, userId: string) {
    try {
      if (!avatar) {
        throw new HttpException('Файл не найден', 400)
      }
      const avatarPath = await this.fileService.createFile(FileType.IMAGE, avatar);
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: {
          avatar: avatarPath,
        },
      });
      return user
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении аватара',
        error.status || 500,
      );
    }
  }

  async changePassword(userId: string, old: string, newPassword: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new HttpException('Пользователь не найден', 404);
      }

      const isValid = await argon2.verify(user.password, old);
      if (!isValid) {
        throw new HttpException('Неверный пароль', 400);
      }

      const hashedPassword = await argon2.hash(newPassword);

      await this.prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword,
        },
      });

    }
    catch (error) {
      console.log(error)
    }

  }
}
