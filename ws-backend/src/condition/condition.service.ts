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
      return this.prisma.condition.create({
        data: {
          name: createConditionDto.name
        }
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при создании условия',
        error.status || 500,
      );
    }
  }

  async findAll() {
    try {
      return this.prisma.condition.findMany({ orderBy: { createdAt: 'asc' } });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении условий',
        error.status || 500,
      );
    }
  }

  async findOne(id: string) {
    try {
      return this.prisma.condition.findUnique({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении условия',
        error.status || 500,
      );
    }
  }

  async update(id: string, updateConditionDto: UpdateConditionDto) {
    try {
      return this.prisma.condition.update({
        where: { id },
        data: {
          name: updateConditionDto.name
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении условия',
        error.status || 500,
      );
    }
  }

  async remove(id: string) {
    try {
      return this.prisma.condition.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении условия',
        error.status || 500,
      );
    }
  }
}
