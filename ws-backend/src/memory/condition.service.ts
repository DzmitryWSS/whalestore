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
      return this.prisma.memory.create({
        data: {
          name: createConditionDto.name
        }
      })
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при создании memory',
        error.status || 500,
      );
    }
  }

  async findAll() {
    try {
      return this.prisma.memory.findMany({ orderBy: { createdAt: 'asc' } });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении memory',
        error.status || 500,
      );
    }
  }

  async findOne(id: number) {
    try {
      return this.prisma.memory.findUnique({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при получении memory',
        error.status || 500,
      );
    }
  }

  async update(id: number, updateConditionDto: UpdateConditionDto) {
    try {
      return this.prisma.memory.update({
        where: { id },
        data: {
          name: updateConditionDto.name
        }
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при обновлении memory',
        error.status || 500,
      );
    }
  }

  async remove(id: number) {
    try {
      return this.prisma.memory.delete({
        where: { id },
      });
    } catch (error) {
      console.log(error);
      throw new HttpException(
        error.message || 'Ошибка при удалении memory',
        error.status || 500,
      );
    }
  }
}
