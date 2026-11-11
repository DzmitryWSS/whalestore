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
exports.BlogStepsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let BlogStepsService = class BlogStepsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createBlogStepDto) {
        try {
            return this.prisma.blogSteps.create({
                data: {
                    title: createBlogStepDto.title,
                    content: createBlogStepDto.content,
                    blog: {
                        connect: {
                            id: createBlogStepDto.blogId
                        }
                    }
                }
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при создании шага блога', error.status || 500);
        }
    }
    async findAll() {
        try {
            return this.prisma.blogSteps.findMany({ orderBy: { createdAt: 'asc' } });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении шагов блога', error.status || 500);
        }
    }
    async findOne(id) {
        try {
            return this.prisma.blogSteps.findUnique({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении шага блога', error.status || 500);
        }
    }
    async update(id, updateBlogStepDto) {
        try {
            return this.prisma.blogSteps.update({
                where: { id },
                data: {
                    title: updateBlogStepDto.title,
                    content: updateBlogStepDto.content,
                },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении шага блога', error.status || 500);
        }
    }
    async remove(id) {
        try {
            return this.prisma.blogSteps.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении шага блога', error.status || 500);
        }
    }
};
exports.BlogStepsService = BlogStepsService;
exports.BlogStepsService = BlogStepsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BlogStepsService);
//# sourceMappingURL=blog-steps.service.js.map