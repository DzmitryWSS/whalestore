import { Module } from '@nestjs/common';
import { BannerService } from './banner.service';
import { BannerController } from './banner.controller';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';
import { AdminService } from 'src/admin/admin.service';
import { JwtService } from '@nestjs/jwt';
import { FileService } from 'src/file/file.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [BannerController],
  providers: [BannerService, AdminService, JwtService, FileService],
})
export class BannerModule { }
