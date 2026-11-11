import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService } from 'src/file/file.service';
export declare class BannerService {
    private prisma;
    private fileService;
    constructor(prisma: PrismaService, fileService: FileService);
    create(createBannerDto: CreateBannerDto, imgPc: any, imgMobile: any): Promise<{
        id: string;
        updatedAt: Date;
        title: string;
        description: string;
        imgPc: string;
        imgMobile: string;
        reatedAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        updatedAt: Date;
        title: string;
        description: string;
        imgPc: string;
        imgMobile: string;
        reatedAt: Date;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        updatedAt: Date;
        title: string;
        description: string;
        imgPc: string;
        imgMobile: string;
        reatedAt: Date;
    }>;
    update(id: string, updateBannerDto: UpdateBannerDto, imgPc: any, imgMobile: any): Promise<{
        id: string;
        updatedAt: Date;
        title: string;
        description: string;
        imgPc: string;
        imgMobile: string;
        reatedAt: Date;
    }>;
    remove(id: string): Promise<{
        id: string;
        updatedAt: Date;
        title: string;
        description: string;
        imgPc: string;
        imgMobile: string;
        reatedAt: Date;
    }>;
}
