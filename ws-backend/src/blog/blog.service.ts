import { HttpException, Injectable } from '@nestjs/common';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService, FileType } from 'src/file/file.service';
import { generateSlug } from 'src/config/helpers';

@Injectable()
export class BlogService {
  constructor(
    private prisma: PrismaService,
    private fileService: FileService
  ) { }

  async create(createBlogDto: CreateBlogDto, picture: any) {
    try {
      let picturePath: string | null = null;
      if (picture) {
        picturePath = await this.fileService.createFile(FileType.IMAGE, picture);
      }

      const blog = await this.prisma.blog.create({
        data: {
          ...createBlogDto,
          image: picturePath ? picturePath : null,
          slug: generateSlug(createBlogDto.title)
        },
      });
      return blog
    } catch (error) {
      console.log(error)
      throw new HttpException(
        error.message || 'Ошибка при создании блога',
        error.status || 500,
      );
    }
  }

  async getByCatId(catId: string) {
    try {
      return this.prisma.blog.findMany({
        where: { blogCategoryId: catId },
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении блогов',
        error.status || 500,
      );
    }
  }

  async findAll(page: number, limit: number) {
    try {
      const data = await this.prisma.blog.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' }, include: { blogSteps: true } });

      return {
        data,
        count: await this.prisma.blog.count(),
      }
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении блогов',
        error.status || 500,
      );
    }
  }

  async getBySlug(slug: string) {
    try {
      return this.prisma.blog.findUnique({
        include: { blogSteps: true },
        where: { slug },
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении блога',
        error.status || 500,
      );
    }
  }

  async findOne(id: string) {
    try {
      return this.prisma.blog.findUnique({
        where: { id },
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении блога',
        error.status || 500,
      );
    }
  }

  async update(id: string, updateBlogDto: UpdateBlogDto, picture: any) {
    try {
      const oldData = await this.prisma.blog.findUnique({
        where: { id },
      })
      let picturePath: string | null = null;
      if (picture) {
        picturePath = await this.fileService.createFile(FileType.IMAGE, picture);
      }
      return this.prisma.blog.update({
        where: { id },
        data: {
          ...updateBlogDto,
          image: picturePath ? picturePath : oldData.image,
        },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении блога',
        error.status || 500,
      );
    }
  }

  async remove(id: string) {
    try {
      return this.prisma.blog.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении блога',
        error.status || 500,
      );
    }
  }
}
