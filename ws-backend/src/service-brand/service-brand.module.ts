import { Module } from '@nestjs/common';
import { ServiceBrandService } from './service-brand.service';
import { ServiceBrandController } from './service-brand.controller';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from 'src/admin/admin.service';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';
import { FileService } from 'src/file/file.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [ServiceBrandController],
  providers: [ServiceBrandService, JwtService, AdminService, FileService],
})
export class ServiceBrandModule {}
