import { BannerService } from './banner.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
export declare class BannerController {
    private readonly bannerService;
    constructor(bannerService: BannerService);
    create(createBannerDto: CreateBannerDto, files: any): Promise<{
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
    update(id: string, updateBannerDto: UpdateBannerDto, files: any): Promise<{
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
