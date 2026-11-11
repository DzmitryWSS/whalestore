import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFiles, UseGuards, Res, Req, HttpException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, LoginDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { UserGuard } from 'src/auth/user.guard';
import { AdminGuard } from 'src/auth/admin.guard';
import { Response } from 'express';
import { RateLimit, RateLimitGuard } from 'src/common/rate-limit';
import { MANY_FILES, ONE_FILE } from 'src/file/upload-limits';


@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @UseGuards(RateLimitGuard)
  @RateLimit({ name: 'user-register-ip', limit: 10, windowSec: 3600, by: 'ip' }, { name: 'user-register-email', limit: 5, windowSec: 3600, by: { body: 'email' } })
  @Post()
  @UseInterceptors(FileFieldsInterceptor([{ name: 'avatar', maxCount: 1 }], { limits: ONE_FILE }))
  create(@Body() createUserDto: CreateUserDto, @UploadedFiles() files, @Res({ passthrough: true }) res: Response) {
    return this.usersService.create(res, createUserDto, files ? files?.avatar[0] : null);
  }

  @UseGuards(RateLimitGuard)
  @RateLimit({ name: 'user-login-ip', limit: 20, windowSec: 600, by: 'ip' }, { name: 'user-login-email', limit: 10, windowSec: 600, by: { body: 'email' } })
  @Post('login')
  async login(@Res({ passthrough: true }) res: Response, @Body() body: LoginDto) {
    return this.usersService.login(res, body);
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    res.clearCookie('refresh_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return { message: 'Вы вышли из системы' };
  }

  // anonymous callers could replace any user's password (the new one is not delivered anywhere): staff only
  @Post('reset-password')
  @UseGuards(AdminGuard)
  async resetPassword(@Body('emailOrUsername') emailOrUsername: string) {
    return this.usersService.resetPassword(emailOrUsername);
  }

  @Post('change-avatar')
  @UseGuards(UserGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'avatar', maxCount: 1 }], { limits: ONE_FILE }))
  async changeAvatar(@UploadedFiles() files, @Req() req) {
    return this.usersService.changeAvatar(files ? files?.avatar[0] : null, req?.user?.sub);
  }

  // the list holds every user's e-mail, phone and name
  @Get()
  @UseGuards(AdminGuard)
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @UseGuards(AdminGuard)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }


  @Patch()
  @UseGuards(UserGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'avatar', maxCount: 1 }], { limits: ONE_FILE }))
  update(@Req() req, @Body() updateUserDto: UpdateUserDto, @UploadedFiles() files) {
    const id = req?.user?.sub;
    console.log(id)
    if (!id) throw new HttpException('Пользователь не авторизован', 401);
    return this.usersService.update(id, updateUserDto, files ? files?.avatar[0] : null);
  }

  @Patch('pass/:old/:new')
  @UseGuards(UserGuard)
  changePassword(@Req() req, @Param('old') old: string, @Param('new') newPassword: string) {
    return this.usersService.changePassword(req?.user?.sub, old, newPassword);
  }


  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }


}
