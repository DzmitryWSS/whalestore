import { HttpException, Injectable } from '@nestjs/common';
import { CreateBlogCategoryDto } from './dto/create-blog-category.dto';
import { UpdateBlogCategoryDto } from './dto/update-blog-category.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class BlogCategoryService {
  constructor(
    private prismaService: PrismaService
  ) { }

  async create(createBlogCategoryDto: CreateBlogCategoryDto) {
    try {
      return this.prismaService.blogCategory.create({
        data: {
          name: createBlogCategoryDto.name
        }
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при создании категории',
        error.status || 500,
      );
    }
  }

  async findAll() {
    try {
      return this.prismaService.blogCategory.findMany({ orderBy: { createdAt: 'asc' } });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении категории',
        error.status || 500,
      );
    }
  }

  async findOne(id: string) {
    try {
      return this.prismaService.blogCategory.findUnique({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении категории',
        error.status || 500,
      );
    }
  }

  async update(id: string, updateBlogCategoryDto: UpdateBlogCategoryDto) {
    try {
      return this.prismaService.blogCategory.update({
        where: { id },
        data: {
          name: updateBlogCategoryDto.name
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении категории',
        error.status || 500,
      );
    }
  }

  async remove(id: string) {
    try {
      return this.prismaService.blogCategory.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении категории',
        error.status || 500,
      );
    }
  }
}
