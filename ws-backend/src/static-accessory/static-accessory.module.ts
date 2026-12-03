import { Module } from '@nestjs/common';
import { StaticAccessoryController } from './static-accessory.controller';

@Module({ controllers: [StaticAccessoryController] })
export class StaticAccessoryModule { }
