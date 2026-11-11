import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { BannerService } from './banner.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { AdminGuard } from 'src/auth/admin.guard';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { MANY_FILES, ONE_FILE } from 'src/file/upload-limits';

@Controller('banner')
export class BannerController {
  constructor(private readonly bannerService: BannerService) { }

  @Post()
  @UseGuards(AdminGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imgPc', maxCount: 1 }, { name: 'imgMobile', maxCount: 1 }], { limits: ONE_FILE }))
  create(@Body() createBannerDto: CreateBannerDto, @UploadedFiles() files) {
    return this.bannerService.create(createBannerDto, files ? files?.imgPc[0] : null, files ? files?.imgMobile[0] : null);
  }

  @Get()
  findAll() {
    return this.bannerService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bannerService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imgPc', maxCount: 1 }, { name: 'imgMobile', maxCount: 1 }], { limits: ONE_FILE }))
  update(@Param('id') id: string, @Body() updateBannerDto: UpdateBannerDto, @UploadedFiles() files) {
    return this.bannerService.update(id, updateBannerDto, files?.imgPc?.[0] ?? null, files?.imgMobile?.[0] ?? null);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bannerService.remove(id);
  }
}
