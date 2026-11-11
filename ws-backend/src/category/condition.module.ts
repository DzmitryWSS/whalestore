import { Module } from '@nestjs/common';
import { ConditionService } from './condition.service';
import { ConditionController } from './condition.controller';
import { AdminService } from 'src/admin/admin.service';
import { JwtService } from '@nestjs/jwt';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';
import { FileService } from 'src/file/file.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [ConditionController],
  providers: [ConditionService, AdminService, JwtService, FileService],
})
export class CategoryModule { }
