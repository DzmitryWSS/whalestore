import { HttpException, Injectable } from '@nestjs/common';
import { CreateServiceBrandDto } from './dto/create-service-brand.dto';
import { UpdateServiceBrandDto } from './dto/update-service-brand.dto';
import { PrismaService } from 'src/prisma.service';
import { generateSlug } from 'src/config/helpers';
import { FileService, FileType } from 'src/file/file.service';

@Injectable()
export class ServiceBrandService {
  constructor(
    private readonly prisma: PrismaService, private fileService: FileService
  ) { }

  async create(createServiceBrandDto: CreateServiceBrandDto, image: any) {
    try {
      if (!image) {
        throw new HttpException(
          'Ошибка при создании услуги',
          500,
        );
      }
      const path = await this.fileService.createFile(FileType.IMAGE, image);
      return this.prisma.serviceBrand.create({
        data: {
          name: createServiceBrandDto.name,
          slug: generateSlug(createServiceBrandDto.name),
          image: path
        }
      })
    } catch (error) {
      console.log(error)
    }
  }

  async findAll(page: number, limit: number) {
    try {
      const data = await this.prisma.serviceBrand.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' } });
      return {
        data,
        count: await this.prisma.serviceBrand.count()
      }
    } catch (error) {
      console.log(error)
    }
  }

  async findAllByModel() {
    try {
      return this.prisma.serviceBrand.findMany({
        include: {
          models: true
        }
      })
    } catch (error) {
      console.log(error)
    }
  }

  async findOne(id: string) {
    try {
      return this.prisma.serviceBrand.findUnique({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении услуги',
        error.status || 500,
      );
    }
  }

  async update(id: string, updateServiceBrandDto: UpdateServiceBrandDto, image?: any) {
    try {
      const oldData = await this.prisma.serviceBrand.findUnique({
        where: { id },
      })
      let imagePath: string | null = null;
      if (image) {
        imagePath = await this.fileService.createFile(FileType.IMAGE, image);
      }
      
      return this.prisma.serviceBrand.update({
        where: { id },
        data: {
          name: updateServiceBrandDto.name,
          slug: generateSlug(updateServiceBrandDto.name),
          image: image ? imagePath : oldData.image
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении услуги',
        error.status || 500,
      );
    }
  }

  async getModelsByBrand(id: string) {
    try {
      return this.prisma.serviceBrand.findUnique({
        where: { id },
        include: {
          models: true
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении услуги',
        error.status || 500,
      );
    }
  }

  async getModelByBrandSlug(slug: string) {
    try {
      return this.prisma.serviceBrand.findUnique({
        where: { slug },
        include: {
          models: true
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении услуги',
        error.status || 500,
      );
    }
  }

  async remove(id: string) {
    try {
      return this.prisma.serviceBrand.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении услуги',
        error.status || 500,
      );
    }
  }
}
