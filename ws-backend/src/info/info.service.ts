import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateInfoDto } from './dto/create-info.dto';
import { UpdateInfoDto } from './dto/update-info.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class InfoService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(createInfoDto: CreateInfoDto) {
    return await this.prisma.info.create({
      data: createInfoDto,
    });
  }

  async findAll() {
    return await this.prisma.info.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const info = await this.prisma.info.findUnique({
      where: { id },
    });

    if (!info) {
      throw new NotFoundException(`Info with ID ${id} not found`);
    }

    return info;
  }

  async update(id: string, updateInfoDto: UpdateInfoDto) {
    try {
      return await this.prisma.info.update({
        where: { id },
        data: updateInfoDto,
      });
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Info with ID ${id} not found`);
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.info.delete({
        where: { id },
      });
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Info with ID ${id} not found`);
      }
      throw error;
    }
  }
}