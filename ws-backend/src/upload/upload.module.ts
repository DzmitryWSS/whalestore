import { Module } from '@nestjs/common';
import { FileService } from 'src/file/file.service';
import { UploadController } from './upload.controller';

@Module({ controllers: [UploadController], providers: [FileService] })
export class UploadModule { }
