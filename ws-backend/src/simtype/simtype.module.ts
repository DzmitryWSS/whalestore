import { Module } from '@nestjs/common';
import { SimtypeService } from './simtype.service';
import { SimtypeController } from './simtype.controller';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from 'src/admin/admin.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [SimtypeController],
  providers: [SimtypeService, AdminService, JwtService],
})
export class SimtypeModule { }
