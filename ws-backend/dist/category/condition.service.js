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
exports.ConditionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const helpers_1 = require("../config/helpers");
const file_service_1 = require("../file/file.service");
let ConditionService = class ConditionService {
    constructor(prisma, fileService) {
        this.prisma = prisma;
        this.fileService = fileService;
    }
    async create(createConditionDto, icon) {
        try {
            let picturePath = null;
            if (icon) {
                picturePath = await this.fileService.createFile(file_service_1.FileType.IMAGE, icon, { svg: true });
            }
            return this.prisma.category.create({
                data: {
                    icon: picturePath,
                    name: createConditionDto.name
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при создании категории', error.status || 500);
        }
    }
    async setSlug() {
        try {
            const categories = await this.prisma.category.findMany();
            for (const category of categories) {
                if (!category.slug) {
                    await this.prisma.category.update({
                        where: { id: category.id },
                        data: {
                            slug: (0, helpers_1.generateSlug)(category.name),
                        },
                    });
                }
            }
            return 'Kategoriyalar slugga o\'zgartirildi';
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении категорий', error.status || 500);
        }
    }
    async findAll() {
        try {
            return this.prisma.category.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении категории', error.status || 500);
        }
    }
    async findOne(id) {
        try {
            return this.prisma.category.findUnique({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении категории', error.status || 500);
        }
    }
    async update(id, updateConditionDto, picture) {
        try {
            const oldData = await this.prisma.category.findUnique({
                where: { id },
            });
            let picturePath = null;
            if (picture) {
                picturePath = await this.fileService.createFile(file_service_1.FileType.IMAGE, picture, { svg: true });
            }
            return this.prisma.category.update({
                where: { id },
                data: {
                    name: updateConditionDto.name,
                    icon: picturePath ? picturePath : oldData.icon
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении категории', error.status || 500);
        }
    }
    async remove(id) {
        try {
            return this.prisma.category.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении категории', error.status || 500);
        }
    }
};
exports.ConditionService = ConditionService;
exports.ConditionService = ConditionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        file_service_1.FileService])
], ConditionService);
//# sourceMappingURL=condition.service.js.map