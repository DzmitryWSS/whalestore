import { Module } from '@nestjs/common';
import { ServiceModelService } from './service-model.service';
import { ServiceModelController } from './service-model.controller';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from 'src/admin/admin.service';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [ServiceModelController],
  providers: [ServiceModelService, JwtService, AdminService],
})
export class ServiceModelModule {}
