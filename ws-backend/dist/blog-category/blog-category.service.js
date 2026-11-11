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
exports.BlogCategoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let BlogCategoryService = class BlogCategoryService {
    constructor(prismaService) {
        this.prismaService = prismaService;
    }
    async create(createBlogCategoryDto) {
        try {
            return this.prismaService.blogCategory.create({
                data: {
                    name: createBlogCategoryDto.name
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при создании категории', error.status || 500);
        }
    }
    async findAll() {
        try {
            return this.prismaService.blogCategory.findMany({ orderBy: { createdAt: 'asc' } });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении категории', error.status || 500);
        }
    }
    async findOne(id) {
        try {
            return this.prismaService.blogCategory.findUnique({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении категории', error.status || 500);
        }
    }
    async update(id, updateBlogCategoryDto) {
        try {
            return this.prismaService.blogCategory.update({
                where: { id },
                data: {
                    name: updateBlogCategoryDto.name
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
            return this.prismaService.blogCategory.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении категории', error.status || 500);
        }
    }
};
exports.BlogCategoryService = BlogCategoryService;
exports.BlogCategoryService = BlogCategoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BlogCategoryService);
//# sourceMappingURL=blog-category.service.js.map