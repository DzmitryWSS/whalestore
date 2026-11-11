"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BannerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const file_service_1 = require("../file/file.service");
let BannerService = class BannerService {
    constructor(prisma, fileService) {
        this.prisma = prisma;
        this.fileService = fileService;
    }
    async create(createBannerDto, imgPc, imgMobile) {
        try {
            if (!imgPc && !imgMobile) {
                throw new Error('At least one image (imgPc or imgMobile) must be provided');
            }
            let imgPcPath = null;
            let imgMobilePath = null;
            if (imgPc) {
                imgPcPath = await this.fileService.createFile(file_service_1.FileType.IMAGE, imgPc, { svg: true });
            }
            if (imgMobile) {
                imgMobilePath = await this.fileService.createFile(file_service_1.FileType.IMAGE, imgMobile, { svg: true });
            }
            return this.prisma.banner.create({
                data: {
                    title: createBannerDto.title,
                    description: createBannerDto.description,
                    imgPc: imgPcPath,
                    imgMobile: imgMobilePath
                }
            });
        }
        catch (error) {
            throw error;
        }
    }
    async findAll() {
        return this.prisma.banner.findMany();
    }
    async findOne(id) {
        try {
            const banner = await this.prisma.banner.findUnique({
                where: { id: id },
            });
            if (!banner) {
                throw new Error(`Banner with ID ${id} not found`);
            }
            return banner;
        }
        catch (error) {
            throw error;
        }
    }
    async update(id, updateBannerDto, imgPc, imgMobile) {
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
                imgPcPath = await this.fileService.createFile(file_service_1.FileType.IMAGE, imgPc, { svg: true });
            }
            if (imgMobile) {
                imgMobilePath = await this.fileService.createFile(file_service_1.FileType.IMAGE, imgMobile, { svg: true });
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
        }
        catch (error) {
            throw error;
        }
    }
    async remove(id) {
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
        }
        catch (error) {
            throw error;
        }
    }
};
exports.BannerService = BannerService;
exports.BannerService = BannerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        file_service_1.FileService])
], BannerService);
//# sourceMappingURL=banner.service.js.map