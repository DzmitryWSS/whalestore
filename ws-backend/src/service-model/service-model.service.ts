import { HttpException, Injectable } from '@nestjs/common';
import { CreateServiceModelDto } from './dto/create-service-model.dto';
import { UpdateServiceModelDto } from './dto/update-service-model.dto';
import { PrismaService } from 'src/prisma.service';
import { generateSlug } from 'src/config/helpers';

@Injectable()
export class ServiceModelService {
  constructor(
    private prisma: PrismaService
  ) {}
  async create(createServiceModelDto: CreateServiceModelDto) {
    try {
      const serviceModel = await this.prisma.serviceModel.create({
        data: {
          name: createServiceModelDto.name,
          serviceBrandId: createServiceModelDto.serviceBrandId,
          slug: generateSlug(createServiceModelDto.name)
        }
      })
    } catch (error) {
      console.log(error)
    }
  }

  async findAll(page: number, limit: number) {
    try {
      const data = await this.prisma.serviceModel.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' } });
      return {
        data,
        count: await this.prisma.serviceModel.count()
      }
    } catch (error) {
      console.log(error)
    }
  }

  async findOne(id: string) {
    try {
      return this.prisma.serviceModel.findUnique({
        where: { id },
      })
    } catch (error) {
      console.log(error)
    }
  }

  async findBySlug(slug: string) {
    try {
      return this.prisma.serviceModel.findUnique({
        where: { slug },
        include: {
          services: true
        }
      })
    } catch (error) {
      console.log(error)
    }
  }

  async update(id: string, updateServiceModelDto: UpdateServiceModelDto) {
    try {
      return this.prisma.serviceModel.update({
        where: { id },
        data: {
          name: updateServiceModelDto.name,
          slug: generateSlug(updateServiceModelDto.name)
        }
      })
    } catch (error) {
      console.log(error)
    }
  }

  async remove(id: string) {
    try {
      return this.prisma.serviceModel.delete({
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
