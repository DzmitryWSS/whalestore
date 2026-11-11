import { Module } from '@nestjs/common';
import { InfoService } from './info.service';
import { InfoController } from './info.controller';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from 'src/admin/admin.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [InfoController],
  providers: [InfoService, AdminService, JwtService],
})
export class InfoModule { }
