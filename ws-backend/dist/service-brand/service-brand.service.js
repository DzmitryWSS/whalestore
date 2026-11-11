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
exports.ServiceBrandService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const helpers_1 = require("../config/helpers");
const file_service_1 = require("../file/file.service");
let ServiceBrandService = class ServiceBrandService {
    constructor(prisma, fileService) {
        this.prisma = prisma;
        this.fileService = fileService;
    }
    async create(createServiceBrandDto, image) {
        try {
            if (!image) {
                throw new common_1.HttpException('Ошибка при создании услуги', 500);
            }
            const path = await this.fileService.createFile(file_service_1.FileType.IMAGE, image);
            return this.prisma.serviceBrand.create({
                data: {
                    name: createServiceBrandDto.name,
                    slug: (0, helpers_1.generateSlug)(createServiceBrandDto.name),
                    image: path
                }
            });
        }
        catch (error) {
            console.log(error);
        }
    }
    async findAll(page, limit) {
        try {
            const data = await this.prisma.serviceBrand.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' } });
            return {
                data,
                count: await this.prisma.serviceBrand.count()
            };
        }
        catch (error) {
            console.log(error);
        }
    }
    async findAllByModel() {
        try {
            return this.prisma.serviceBrand.findMany({
                include: {
                    models: true
                }
            });
        }
        catch (error) {
            console.log(error);
        }
    }
    async findOne(id) {
        try {
            return this.prisma.serviceBrand.findUnique({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении услуги', error.status || 500);
        }
    }
    async update(id, updateServiceBrandDto, image) {
        try {
            const oldData = await this.prisma.serviceBrand.findUnique({
                where: { id },
            });
            let imagePath = null;
            if (image) {
                imagePath = await this.fileService.createFile(file_service_1.FileType.IMAGE, image);
            }
            return this.prisma.serviceBrand.update({
                where: { id },
                data: {
                    name: updateServiceBrandDto.name,
                    slug: (0, helpers_1.generateSlug)(updateServiceBrandDto.name),
                    image: image ? imagePath : oldData.image
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении услуги', error.status || 500);
        }
    }
    async getModelsByBrand(id) {
        try {
            return this.prisma.serviceBrand.findUnique({
                where: { id },
                include: {
                    models: true
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении услуги', error.status || 500);
        }
    }
    async getModelByBrandSlug(slug) {
        try {
            return this.prisma.serviceBrand.findUnique({
                where: { slug },
                include: {
                    models: true
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении услуги', error.status || 500);
        }
    }
    async remove(id) {
        try {
            return this.prisma.serviceBrand.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении услуги', error.status || 500);
        }
    }
};
exports.ServiceBrandService = ServiceBrandService;
exports.ServiceBrandService = ServiceBrandService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, file_service_1.FileService])
], ServiceBrandService);
//# sourceMappingURL=service-brand.service.js.map