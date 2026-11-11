import { Module } from '@nestjs/common';
import { LeadModule } from 'src/lead/lead.module';
import { PricelistController } from './pricelist.controller';

@Module({ imports: [LeadModule], controllers: [PricelistController] })
export class PricelistModule { }
