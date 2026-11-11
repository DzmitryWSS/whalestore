import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileService, FileType } from 'src/file/file.service';
import { StaffGuard } from 'src/staff/staff.guard';

// Загрузка картинок из админки (фото Б/У и т.п.) → путь вида image/<uuid>.jpg, как у товаров
@Controller('upload')
@UseGuards(StaffGuard)
export class UploadController {
  constructor(private files: FileService) { }

  @Post('image')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  image(@UploadedFile() file: any) {
    if (!file || !/^image\//.test(file.mimetype)) throw new BadRequestException('Нужна картинка');
    return { path: this.files.createFile(FileType.IMAGE, file) };
  }
}
