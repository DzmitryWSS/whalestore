import { Global, Module } from '@nestjs/common';
import { SectionsAdminController, SectionsOptionsController, SectionsPublicController } from './sections.controller';
import { SectionsService } from './sections.service';

@Global()
@Module({
  controllers: [SectionsPublicController, SectionsOptionsController, SectionsAdminController],
  providers: [SectionsService],
  exports: [SectionsService],
})
export class SectionsModule { }
