import { Module } from '@nestjs/common';
import { BlogCategoryService } from './blog-category.service';
import { BlogCategoryController } from './blog-category.controller';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from 'src/admin/admin.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [BlogCategoryController],
  providers: [BlogCategoryService, JwtService, AdminService],
})
export class BlogCategoryModule { }
