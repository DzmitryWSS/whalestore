import { HttpException, Injectable } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { PrismaService } from 'src/prisma.service';
import { generateSlug } from 'src/config/helpers';

@Injectable()
export class ServiceService {
  constructor(private prismaService: PrismaService) { }

  async create(createServiceDto: CreateServiceDto) {
    return this.prismaService.service.create({
      data: {
        ...createServiceDto,
        slug: generateSlug(createServiceDto.name),
      }
    });
  }

  async findAll(page: number, limit: number) {
    try {
      const data = await this.prismaService.service.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' } });
      return {
        data,
        count: await this.prismaService.service.count()
      }
    } catch (error) {
      console.log(error)
    }
  }

  async findOne(id: string) {
    try {
      return this.prismaService.service.findUnique({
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

  async findBySlug(slug: string) {
    try {
      const service = await this.prismaService.service.findUnique({
        where: { slug },
        include: {
          serviceModel: true,
        }
      });
      // console.log(service)
      // const brand = await this.prismaService.serviceBrand.findUnique({
      //   where: { id: service.serviceModel.serviceBrandId },
      // })
      return service
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении услуги',
        error.status || 500,
      );
    }
  }

  async update(id: string, updateServiceDto: UpdateServiceDto) {
    try {
      return this.prismaService.service.update({
        where: { id },
        data: {
          ...updateServiceDto,
          slug: generateSlug(updateServiceDto.name),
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

  async remove(id: string) {
    try {
      return this.prismaService.service.delete({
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
