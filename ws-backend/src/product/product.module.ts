import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { AdminService } from 'src/admin/admin.service';
import { JwtService } from '@nestjs/jwt';
import { FileService } from 'src/file/file.service';
import { AuthModule } from 'src/auth/auth.module';
import { AdminModule } from 'src/admin/admin.module';
import { OrderService } from 'src/bot/bot.service';
import { OrderService2 } from 'src/bot/bot2.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [ProductController],
  providers: [ProductService, AdminService, JwtService, FileService, OrderService, OrderService2],
})
export class ProductModule { }
