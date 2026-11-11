import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ServiceBrandService } from './service-brand.service';
import { CreateServiceBrandDto } from './dto/create-service-brand.dto';
import { UpdateServiceBrandDto } from './dto/update-service-brand.dto';
import { AdminGuard } from 'src/auth/admin.guard';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { MANY_FILES, ONE_FILE } from 'src/file/upload-limits';

@Controller('service-brand')
export class ServiceBrandController {
  constructor(private readonly serviceBrandService: ServiceBrandService) { }

  @Post()
  @UseGuards(AdminGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'image', maxCount: 1 }], { limits: ONE_FILE }))
  create(@Body() createServiceBrandDto: CreateServiceBrandDto, @UploadedFiles() files) {
    return this.serviceBrandService.create(createServiceBrandDto, files ? files?.image[0] : null);
  }

  @Get("page/:page/:limit")
  findAll(@Param('page') page: number, @Param('limit') limit: number) {
    return this.serviceBrandService.findAll(+page, +limit);
  }

  @Get('by-model')
  findAllByModel() {
    return this.serviceBrandService.findAllByModel();
  }

  @Get('service-brand/:id')
  getModelsByBrand(@Param('id') id: string) {
    return this.serviceBrandService.getModelsByBrand(id);
  }

  @Get('model/:slug')
  getModelByBrandSlug(@Param('slug') slug: string) {
    return this.serviceBrandService.getModelByBrandSlug(slug);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.serviceBrandService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'image', maxCount: 1 }], { limits: ONE_FILE }))
  update(@Param('id') id: string, @Body() updateServiceBrandDto: UpdateServiceBrandDto, @UploadedFiles() files?: any) {
    return this.serviceBrandService.update(id, updateServiceBrandDto, files?.image?.[0] ?? null);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id') id: string) {
    return this.serviceBrandService.remove(id);
  }
}
