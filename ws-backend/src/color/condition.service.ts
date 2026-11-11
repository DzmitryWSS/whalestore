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
      return this.prisma.color.create({
        data: {
          name: createConditionDto.name,
          hex: createConditionDto.hex
        }
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при создании цвета',
        error.status || 500,
      );
    }
  }

  async findAll() {
    try {
      return this.prisma.color.findMany({ orderBy: { createdAt: 'asc' } });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении цвета',
        error.status || 500,
      );
    }
  }

  async findOne(id: number) {
    try {
      return this.prisma.color.findUnique({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении цвета',
        error.status || 500,
      );
    }
  }

  async update(id: number, updateConditionDto: UpdateConditionDto) {
    try {
      return this.prisma.color.update({
        where: { id },
        data: {
          name: updateConditionDto.name,
          hex: updateConditionDto.hex
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении цвета',
        error.status || 500,
      );
    }
  }

  async remove(id: number) {
    try {
      return this.prisma.color.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении цвета',
        error.status || 500,
      );
    }
  }
}
