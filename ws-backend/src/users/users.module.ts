import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { AuthModule } from 'src/auth/auth.module';
import { AdminModule } from 'src/admin/admin.module';
import { FileService } from 'src/file/file.service';
import { JwtModule } from '@nestjs/jwt';
import { AdminService } from 'src/admin/admin.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_REFRESH_SECRET,  // JWT kaliti
      signOptions: { expiresIn: '7d' },  // token muddati
    }),
    forwardRef(() => AuthModule),
    AdminModule
  ],
  controllers: [UsersController],
  providers: [UsersService, FileService, AdminService],
  exports: [UsersService]
})
export class UsersModule { }