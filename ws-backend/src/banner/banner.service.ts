import { Injectable } from '@nestjs/common';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService, FileType } from 'src/file/file.service';

@Injectable()
export class BannerService {
  constructor(
    private prisma: PrismaService,
    private fileService: FileService
  ) { }

  async create(createBannerDto: CreateBannerDto, imgPc: any, imgMobile: any) {
    try {
      if (!imgPc && !imgMobile) {
        throw new Error('At least one image (imgPc or imgMobile) must be provided');
      }
      let imgPcPath = null;
      let imgMobilePath = null;

      if (imgPc) {
        imgPcPath = await this.fileService.createFile(FileType.IMAGE, imgPc, { svg: true });
      }

      if (imgMobile) {
        imgMobilePath = await this.fileService.createFile(FileType.IMAGE, imgMobile, { svg: true });
      }

      return this.prisma.banner.create({
        data: {
          title: createBannerDto.title,
          description: createBannerDto.description,
          imgPc: imgPcPath,
          imgMobile: imgMobilePath
        }
      });
    } catch (error) {
      throw error;
    }
  }

  async findAll() {
    return this.prisma.banner.findMany();
  }

  async findOne(id: string) {
    try {
      const banner = await this.prisma.banner.findUnique({
        where: { id: id },
      });

      if (!banner) {
        throw new Error(`Banner with ID ${id} not found`);
      }

      return banner;
    } catch (error) {
      throw error;
    }
  }

  async update(id: string, updateBannerDto: UpdateBannerDto, imgPc: any, imgMobile: any) {
    try {
      const banner = await this.prisma.banner.findUnique({
        where: { id: id },
      });

      if (!banner) {
        throw new Error(`Banner with ID ${id} not found`);
      }

      let imgPcPath = null;
      let imgMobilePath = null;

      if (imgPc) {
        imgPcPath = await this.fileService.createFile(FileType.IMAGE, imgPc, { svg: true });
      }

      if (imgMobile) {
        imgMobilePath = await this.fileService.createFile(FileType.IMAGE, imgMobile, { svg: true });
      }

      return this.prisma.banner.update({
        where: { id: id },
        data: {
          title: updateBannerDto.title,
          description: updateBannerDto.description,
          imgPc: imgPcPath ? imgPcPath : banner.imgPc,
          imgMobile: imgMobilePath ? imgMobilePath : banner.imgMobile
        }
      });
    } catch (error) {
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const banner = await this.prisma.banner.findUnique({
        where: { id },
      });

      if (!banner) {
        throw new Error(`Banner with ID ${id} not found`);
      }

      return this.prisma.banner.delete({
        where: { id }
      });
    } catch (error) {
      throw error;
    }
  }
}
