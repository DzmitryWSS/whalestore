import { Module } from '@nestjs/common';
import { CampaignController, PromoController } from './marketing.controller';
import { MarketingService } from './marketing.service';

@Module({
  controllers: [PromoController, CampaignController],
  providers: [MarketingService],
  exports: [MarketingService],
})
export class MarketingModule { }
