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
exports.ServiceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const helpers_1 = require("../config/helpers");
let ServiceService = class ServiceService {
    constructor(prismaService) {
        this.prismaService = prismaService;
    }
    async create(createServiceDto) {
        return this.prismaService.service.create({
            data: {
                ...createServiceDto,
                slug: (0, helpers_1.generateSlug)(createServiceDto.name),
            }
        });
    }
    async findAll(page, limit) {
        try {
            const data = await this.prismaService.service.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' } });
            return {
                data,
                count: await this.prismaService.service.count()
            };
        }
        catch (error) {
            console.log(error);
        }
    }
    async findOne(id) {
        try {
            return this.prismaService.service.findUnique({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении услуги', error.status || 500);
        }
    }
    async findBySlug(slug) {
        try {
            const service = await this.prismaService.service.findUnique({
                where: { slug },
                include: {
                    serviceModel: true,
                }
            });
            return service;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении услуги', error.status || 500);
        }
    }
    async update(id, updateServiceDto) {
        try {
            return this.prismaService.service.update({
                where: { id },
                data: {
                    ...updateServiceDto,
                    slug: (0, helpers_1.generateSlug)(updateServiceDto.name),
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении услуги', error.status || 500);
        }
    }
    async remove(id) {
        try {
            return this.prismaService.service.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении услуги', error.status || 500);
        }
    }
};
exports.ServiceService = ServiceService;
exports.ServiceService = ServiceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ServiceService);
//# sourceMappingURL=service.service.js.map