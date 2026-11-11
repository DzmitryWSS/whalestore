import { HttpException, Injectable } from '@nestjs/common';
import { CreateBlogStepDto } from './dto/create-blog-step.dto';
import { UpdateBlogStepDto } from './dto/update-blog-step.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class BlogStepsService {
  constructor(
    private prisma: PrismaService
  ) { }

  async create(createBlogStepDto: CreateBlogStepDto) {
    try {
      return this.prisma.blogSteps.create({
        data: {
          title: createBlogStepDto.title,
          content: createBlogStepDto.content,
          blog: {
            connect: {
              id: createBlogStepDto.blogId
            }
          }
        }
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при создании шага блога',
        error.status || 500,
      );
    }
  }

  async findAll() {
    try {
      return this.prisma.blogSteps.findMany({ orderBy: { createdAt: 'asc' } });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении шагов блога',
        error.status || 500,
      );
    }
  }

  async findOne(id: string) {
    try {
      return this.prisma.blogSteps.findUnique({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении шага блога',
        error.status || 500,
      );
    }
  }

  async update(id: string, updateBlogStepDto: UpdateBlogStepDto) {
    try {
      return this.prisma.blogSteps.update({
        where: { id },
        data: {
          title: updateBlogStepDto.title,
          content: updateBlogStepDto.content,
        },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении шага блога',
        error.status || 500,
      );
    }
  }

  async remove(id: string) {
    try {
      return this.prisma.blogSteps.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении шага блога',
        error.status || 500,
      );
    }
  }
}
