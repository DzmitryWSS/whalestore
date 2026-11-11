import { Injectable } from '@nestjs/common';
import { CreateSimtypeDto } from './dto/create-simtype.dto';
import { UpdateSimtypeDto } from './dto/update-simtype.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class SimtypeService {
  constructor(private prisma: PrismaService) { }

  async create(createSimtypeDto: CreateSimtypeDto) {
    try {
      return await this.prisma.simType.create({
        data: createSimtypeDto
      });
    } catch (error) {
      throw error;
    }
  }

  async findAll() {
    return this.prisma.simType.findMany();
  }

  async findOne(id: string) {
    try {
      return await this.prisma.simType.findUnique({
        where: { id: id.toString() },
      });
    } catch (error) {
      throw error;
    }
  }

  async update(id: string, updateSimtypeDto: UpdateSimtypeDto) {
    try {
      return await this.prisma.simType.update({
        where: { id: id.toString() },
        data: updateSimtypeDto
      });
    } catch (error) {
      throw error;
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.simType.delete({
        where: { id },
      });
    } catch (error) {
      throw error;
    }
  }
}
