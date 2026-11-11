import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ConditionService } from './condition.service';
import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
import { AdminGuard } from 'src/auth/admin.guard';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { MANY_FILES, ONE_FILE } from 'src/file/upload-limits';

@Controller('category')
export class ConditionController {
  constructor(private readonly conditionService: ConditionService) { }

  @Post()
  @UseGuards(AdminGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'icon', maxCount: 1 }], { limits: ONE_FILE }))
  create(@Body() createConditionDto: CreateConditionDto, @UploadedFiles() files) {
    return this.conditionService.create(createConditionDto, files ? files?.icon[0] : null);
  }

  @Get()
  findAll() {
    return this.conditionService.findAll();
  }

  // writes to the database from a GET: staff only (nothing in the shop calls it)
  @Get("set-slug")
  @UseGuards(AdminGuard)
  setSlug() {
    return this.conditionService.setSlug();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.conditionService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'icon', maxCount: 1 }], { limits: ONE_FILE }))
  update(@Param('id') id: string, @Body() updateConditionDto: UpdateConditionDto, @UploadedFiles() files) {
    return this.conditionService.update(+id, updateConditionDto, files?.icon?.[0] ?? null);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id') id: string) {
    return this.conditionService.remove(+id);
  }
}
