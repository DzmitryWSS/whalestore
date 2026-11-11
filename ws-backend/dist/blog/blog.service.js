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
exports.BlogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const file_service_1 = require("../file/file.service");
const helpers_1 = require("../config/helpers");
let BlogService = class BlogService {
    constructor(prisma, fileService) {
        this.prisma = prisma;
        this.fileService = fileService;
    }
    async create(createBlogDto, picture) {
        try {
            let picturePath = null;
            if (picture) {
                picturePath = await this.fileService.createFile(file_service_1.FileType.IMAGE, picture);
            }
            const blog = await this.prisma.blog.create({
                data: {
                    ...createBlogDto,
                    image: picturePath ? picturePath : null,
                    slug: (0, helpers_1.generateSlug)(createBlogDto.title)
                },
            });
            return blog;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при создании блога', error.status || 500);
        }
    }
    async getByCatId(catId) {
        try {
            return this.prisma.blog.findMany({
                where: { blogCategoryId: catId },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении блогов', error.status || 500);
        }
    }
    async findAll(page, limit) {
        try {
            const data = await this.prisma.blog.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'asc' }, include: { blogSteps: true } });
            return {
                data,
                count: await this.prisma.blog.count(),
            };
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении блогов', error.status || 500);
        }
    }
    async getBySlug(slug) {
        try {
            return this.prisma.blog.findUnique({
                include: { blogSteps: true },
                where: { slug },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении блога', error.status || 500);
        }
    }
    async findOne(id) {
        try {
            return this.prisma.blog.findUnique({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении блога', error.status || 500);
        }
    }
    async update(id, updateBlogDto, picture) {
        try {
            const oldData = await this.prisma.blog.findUnique({
                where: { id },
            });
            let picturePath = null;
            if (picture) {
                picturePath = await this.fileService.createFile(file_service_1.FileType.IMAGE, picture);
            }
            return this.prisma.blog.update({
                where: { id },
                data: {
                    ...updateBlogDto,
                    image: picturePath ? picturePath : oldData.image,
                },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении блога', error.status || 500);
        }
    }
    async remove(id) {
        try {
            return this.prisma.blog.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении блога', error.status || 500);
        }
    }
};
exports.BlogService = BlogService;
exports.BlogService = BlogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        file_service_1.FileService])
], BlogService);
//# sourceMappingURL=blog.service.js.map