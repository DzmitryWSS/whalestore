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
exports.ServiceModelService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const helpers_1 = require("../config/helpers");
let ServiceModelService = class ServiceModelService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createServiceModelDto) {
        try {
            const serviceModel = await this.prisma.serviceModel.create({
                data: {
                    name: createServiceModelDto.name,
                    serviceBrandId: createServiceModelDto.serviceBrandId,
                    slug: (0, helpers_1.generateSlug)(createServiceModelDto.name)
                }
            });
        }
        catch (error) {
            console.log(error);
        }
    }
    async findAll(page, limit) {
        try {
            const data = await this.prisma.serviceModel.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' } });
            return {
                data,
                count: await this.prisma.serviceModel.count()
            };
        }
        catch (error) {
            console.log(error);
        }
    }
    async findOne(id) {
        try {
            return this.prisma.serviceModel.findUnique({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
        }
    }
    async findBySlug(slug) {
        try {
            return this.prisma.serviceModel.findUnique({
                where: { slug },
                include: {
                    services: true
                }
            });
        }
        catch (error) {
            console.log(error);
        }
    }
    async update(id, updateServiceModelDto) {
        try {
            return this.prisma.serviceModel.update({
                where: { id },
                data: {
                    name: updateServiceModelDto.name,
                    slug: (0, helpers_1.generateSlug)(updateServiceModelDto.name)
                }
            });
        }
        catch (error) {
            console.log(error);
        }
    }
    async remove(id) {
        try {
            return this.prisma.serviceModel.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении услуги', error.status || 500);
        }
    }
};
exports.ServiceModelService = ServiceModelService;
exports.ServiceModelService = ServiceModelService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ServiceModelService);
//# sourceMappingURL=service-model.service.js.map