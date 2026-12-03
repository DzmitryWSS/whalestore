import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminModule } from 'src/admin/admin.module';
import { AdminService } from 'src/admin/admin.service';
import { AuthModule } from 'src/auth/auth.module';
import { MarketingModule } from 'src/marketing/marketing.module';
import { NotifyController } from './notify.controller';
import { LeadController } from './lead.controller';
import { LeadService } from './lead.service';
import { LeadTelegramService } from './lead-telegram.service';
import { TbankService } from './tbank.service';

@Module({
  imports: [AdminModule, AuthModule, MarketingModule],
  controllers: [LeadController, NotifyController],
  providers: [LeadService, LeadTelegramService, TbankService, AdminService, JwtService],
  exports: [LeadService, LeadTelegramService],
})
export class LeadModule { }
