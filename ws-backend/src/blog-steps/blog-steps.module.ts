import { Module } from '@nestjs/common';
import { BlogStepsService } from './blog-steps.service';
import { BlogStepsController } from './blog-steps.controller';
import { AdminModule } from 'src/admin/admin.module';
import { AuthModule } from 'src/auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from 'src/admin/admin.service';

@Module({
  imports: [
    AdminModule,
    AuthModule
  ],
  controllers: [BlogStepsController],
  providers: [BlogStepsService, JwtService, AdminService],
})
export class BlogStepsModule {}
