import { HttpException, Injectable } from '@nestjs/common';
import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class ConditionService {
  constructor(
    private prisma: PrismaService
  ) { }

  async create(createConditionDto: CreateConditionDto) {
    try {
      return this.prisma.brand.create({
        data: {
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

  async findAll() {
    try {
      return this.prisma.brand.findMany({ orderBy: { createdAt: 'asc' } });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении брендов',
        error.status || 500,
      );
    }
  }

  async findOne(id: number) {
    try {
      return this.prisma.brand.findUnique({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении бренда',
        error.status || 500,
      );
    }
  }

  async update(id: number, updateConditionDto: UpdateConditionDto) {
    try {
      return this.prisma.brand.update({
        where: { id },
        data: {
          name: updateConditionDto.name
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении бренда',
        error.status || 500,
      );
    }
  }
 
  async remove(id: number) {
    try {
      return this.prisma.brand.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении бренда',
        error.status || 500,
      );
    }
  }
}
