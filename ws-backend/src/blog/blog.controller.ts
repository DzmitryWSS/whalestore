import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFiles, UseGuards } from '@nestjs/common';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { AdminGuard } from 'src/auth/admin.guard';
import { MANY_FILES, ONE_FILE } from 'src/file/upload-limits';

@Controller('blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) { }

  @UseGuards(AdminGuard)
  @Post()
  @UseInterceptors(FileFieldsInterceptor([{ name: 'image', maxCount: 1 }], { limits: ONE_FILE }))
  create(@Body() createBlogDto: CreateBlogDto, @UploadedFiles() files) {
    return this.blogService.create(createBlogDto, files ? files?.image[0] : null);
  }

  @Get("cat/:catId")
  getByCatId(@Param('catId') catId: string) {
    return this.blogService.getByCatId(catId);
  }

  @Get("all/:page/:limit")
  findAll(@Param('page') page: number, @Param('limit') limit: number) {
    return this.blogService.findAll(+page, +limit);
  }

  @Get('slug/:slug')
  getBySlug(@Param('slug') slug: string) {
    return this.blogService.getBySlug(slug);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.blogService.findOne(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'image', maxCount: 1 }], { limits: ONE_FILE }))
  update(@Param('id') id: string, @Body() updateBlogDto: UpdateBlogDto, @UploadedFiles() files) {
    return this.blogService.update(id, updateBlogDto, files?.image?.[0] ?? null);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.blogService.remove(id);
  }
}
