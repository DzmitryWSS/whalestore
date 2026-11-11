import { Module } from '@nestjs/common';
import { ExportsController } from './exports.controller';
import { FeedService } from './feed.service';

@Module({ controllers: [ExportsController], providers: [FeedService] })
export class ExportsModule { }
