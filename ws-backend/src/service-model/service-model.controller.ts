import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ServiceModelService } from './service-model.service';
import { CreateServiceModelDto } from './dto/create-service-model.dto';
import { UpdateServiceModelDto } from './dto/update-service-model.dto';
import { AdminGuard } from 'src/auth/admin.guard';

@Controller('service-model')
export class ServiceModelController {
  constructor(private readonly serviceModelService: ServiceModelService) {}

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createServiceModelDto: CreateServiceModelDto) {
    return this.serviceModelService.create(createServiceModelDto);
  }

  @Get("page/:page/:limit")
  findAll(@Param('page') page: number, @Param('limit') limit: number) {
    return this.serviceModelService.findAll(+page, +limit);
  }

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.serviceModelService.findBySlug(slug);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.serviceModelService.findOne(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateServiceModelDto: UpdateServiceModelDto) {
    return this.serviceModelService.update(id, updateServiceModelDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.serviceModelService.remove(id);
  }
}
