import { HttpException, Injectable } from '@nestjs/common';
import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
import { PrismaService } from 'src/prisma.service';
import { generateSlug } from 'src/config/helpers';
import { FileService, FileType } from 'src/file/file.service';

@Injectable()
export class ConditionService {
  constructor(
    private prisma: PrismaService,
    private fileService: FileService
  ) { }

  async create(createConditionDto: CreateConditionDto, icon: any) {
    try {
      let picturePath: string | null = null;
      if (icon) {
        picturePath = await this.fileService.createFile(FileType.IMAGE, icon, { svg: true });
      }
      return this.prisma.category.create({
        data: {
          icon: picturePath,
          name: createConditionDto.name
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

  async setSlug() {
    try {
      // Barcha kategoriyalarni olish
      const categories = await this.prisma.category.findMany();

      // Har bir kategoriya uchun slug yangilash
      for (const category of categories) {
        if (!category.slug) { // faqat slug bo'lmasa yangilaymiz
          await this.prisma.category.update({
            where: { id: category.id },
            data: {
              slug: generateSlug(category.name),
            },
          });
        }
      }

      return 'Kategoriyalar slugga o\'zgartirildi';
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении категорий',
        error.status || 500,
      );
    }
  }

  async findAll() {
    try {
      return this.prisma.category.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении категории',
        error.status || 500,
      );
    }
  }

  async findOne(id: number) {
    try {
      return this.prisma.category.findUnique({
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

  async update(id: number, updateConditionDto: UpdateConditionDto, picture: any) {
    try {

      const oldData = await this.prisma.category.findUnique({
        where: { id },
      })
      let picturePath: string | null = null;
      if (picture) {
        picturePath = await this.fileService.createFile(FileType.IMAGE, picture, { svg: true });
      }

      return this.prisma.category.update({
        where: { id },
        data: {
          name: updateConditionDto.name,
          icon: picturePath ? picturePath : oldData.icon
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

  async remove(id: number) {
    try {
      return this.prisma.category.delete({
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
