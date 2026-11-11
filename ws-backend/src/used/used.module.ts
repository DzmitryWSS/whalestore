import { Module } from '@nestjs/common';
import { UsedController } from './used.controller';

@Module({ controllers: [UsedController] })
export class UsedModule { }
