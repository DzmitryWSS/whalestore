import { Module } from '@nestjs/common';
import { FiltrService } from './filtr.service';
import { FiltrController } from './filtr.controller';

@Module({
  controllers: [FiltrController],
  providers: [FiltrService],
})
export class FiltrModule {}
