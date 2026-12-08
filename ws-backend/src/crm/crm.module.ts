import { Module } from '@nestjs/common';
import { LeadModule } from 'src/lead/lead.module';
import { CrmController } from './crm.controller';
import { CrmService } from './crm.service';

@Module({ imports: [LeadModule], controllers: [CrmController], providers: [CrmService] })
export class CrmModule { }
