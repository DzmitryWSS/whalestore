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
exports.InfoService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let InfoService = class InfoService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createInfoDto) {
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
    async findOne(id) {
        const info = await this.prisma.info.findUnique({
            where: { id },
        });
        if (!info) {
            throw new common_1.NotFoundException(`Info with ID ${id} not found`);
        }
        return info;
    }
    async update(id, updateInfoDto) {
        try {
            return await this.prisma.info.update({
                where: { id },
                data: updateInfoDto,
            });
        }
        catch (error) {
            if (error.code === 'P2025') {
                throw new common_1.NotFoundException(`Info with ID ${id} not found`);
            }
            throw error;
        }
    }
    async remove(id) {
        try {
            return await this.prisma.info.delete({
                where: { id },
            });
        }
        catch (error) {
            if (error.code === 'P2025') {
                throw new common_1.NotFoundException(`Info with ID ${id} not found`);
            }
            throw error;
        }
    }
};
exports.InfoService = InfoService;
exports.InfoService = InfoService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InfoService);
//# sourceMappingURL=info.service.js.map