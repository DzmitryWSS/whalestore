import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { BlogStepsService } from './blog-steps.service';
import { CreateBlogStepDto } from './dto/create-blog-step.dto';
import { UpdateBlogStepDto } from './dto/update-blog-step.dto';
import { AdminGuard } from 'src/auth/admin.guard';

@Controller('blog-steps')
export class BlogStepsController {
  constructor(private readonly blogStepsService: BlogStepsService) { }

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() createBlogStepDto: CreateBlogStepDto) {
    return this.blogStepsService.create(createBlogStepDto);
  }

  @Get()
  findAll() {
    return this.blogStepsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.blogStepsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(@Param('id') id: string, @Body() updateBlogStepDto: UpdateBlogStepDto) {
    return this.blogStepsService.update(id, updateBlogStepDto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id') id: string) {
    return this.blogStepsService.remove(id);
  }
}
