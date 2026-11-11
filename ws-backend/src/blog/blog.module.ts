import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminModule } from 'src/admin/admin.module';
import { AdminService } from 'src/admin/admin.service';
import { AuthModule } from 'src/auth/auth.module';
import { BlogService } from './blog.service';
import { BlogController } from './blog.controller';
import { FileService } from 'src/file/file.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [BlogController],
  providers: [BlogService, FileService, AdminService, JwtService],
})
export class BlogModule { }
