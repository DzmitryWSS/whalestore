import { Injectable } from '@nestjs/common';
import { CreateAdminDto } from './dto/create-admin.dto';
import { PrismaService } from 'src/prisma.service';
import * as argon2 from 'argon2';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService
  ) { }

  async create(createAdminDto: CreateAdminDto) {
    try {
      const hashedPassword = await argon2.hash(createAdminDto.password + "dsjkh82&(78");
      return this.prisma.admin.create({
        data: {
          username: createAdminDto.username,
          password: hashedPassword,
        },
      });
    } catch (error) {
      console.log(error)
      throw error
    }
  }

  async findAdminByUsername(username: string) {
    try {
      return this.prisma.admin.findUnique({
        where: {
          username
        }
      })
    } catch (error) {
      console.log(error)
      throw error
    }
  }

}
