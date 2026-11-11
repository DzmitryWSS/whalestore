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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const admin_token_1 = require("../auth/admin-token");
const prisma_service_1 = require("../prisma.service");
const file_service_1 = require("../file/file.service");
const argon2 = require("argon2");
const jwt_1 = require("@nestjs/jwt");
let UsersService = class UsersService {
    constructor(prisma, fileService, jwtService) {
        this.prisma = prisma;
        this.fileService = fileService;
        this.jwtService = jwtService;
    }
    async create(res, createUserDto, avatar) {
        try {
            const existingUser = await this.prisma.user.findUnique({
                where: { email: createUserDto.email },
            });
            if (existingUser) {
                throw new common_1.HttpException("Пользователь с таким email уже существует", 400);
            }
            let avatarPath = null;
            if (avatar) {
                avatarPath = await this.fileService.createFile(file_service_1.FileType.IMAGE, avatar);
            }
            const hashedPassword = await argon2.hash(createUserDto.password);
            const user = await this.prisma.user.create({
                data: {
                    ...createUserDto,
                    avatar: avatarPath ? avatarPath : null,
                    password: hashedPassword,
                },
            });
            const { password, ...userWithoutPassword } = user;
            const payload = { sub: user.id, username: user.email, kind: admin_token_1.USER_TOKEN_KIND };
            const accessToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_REFRESH_SECRET,
                expiresIn: '15m',
            });
            const refreshToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_REFRESH_SECRET,
                expiresIn: '7d',
            });
            res.cookie('access_token', accessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 15 * 60 * 1000,
            });
            res.cookie('refresh_token', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            return userWithoutPassword;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при создании пользователя', error.status || 500);
        }
    }
    async login(res, { email, password }) {
        try {
            const user = await this.prisma.user.findFirst({
                where: {
                    OR: [
                        { email: email },
                    ],
                },
            });
            if (!user) {
                throw new common_1.HttpException('Пользователь не найден', 404);
            }
            const { password: hashedPassword, ...userWithoutPassword } = user;
            const isValid = await argon2.verify(hashedPassword, password);
            if (!isValid) {
                throw new common_1.HttpException('Неверный пароль', 400);
            }
            const payload = { sub: user.id, username: user.email, kind: admin_token_1.USER_TOKEN_KIND };
            const accessToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_REFRESH_SECRET,
                expiresIn: '15m',
            });
            const refreshToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_REFRESH_SECRET,
                expiresIn: '7d',
            });
            res.cookie('access_token', accessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 15 * 60 * 1000,
            });
            res.cookie('refresh_token', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            return userWithoutPassword;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при входе пользователя', error.status || 500);
        }
    }
    async findAll() {
        try {
            const users = await this.prisma.user.findMany({
                select: {
                    avatar: true,
                    createdAt: true,
                    email: true,
                    firstName: true,
                    id: true,
                    lastName: true,
                    phone: true,
                    updatedAt: true,
                }
            });
            return users;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении пользователей', error.status || 500);
        }
    }
    async resetPassword(emailOrUsername) {
        try {
            const user = await this.prisma.user.findFirst({
                where: {
                    OR: [
                        { email: emailOrUsername },
                    ],
                },
            });
            if (!user) {
                throw new common_1.HttpException('Пользователь не найден', 404);
            }
            const newPassword = Math.random().toString(36).slice(2, 10);
            const hashedPassword = await argon2.hash(newPassword);
            await this.prisma.user.update({
                where: { email: user.email },
                data: {
                    password: hashedPassword,
                },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении пользователей', error.status || 500);
        }
    }
    async findOne(id) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id },
            });
            if (!user) {
                throw new common_1.HttpException('Bunday foydalanuvchi topilmadi', 404);
            }
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении пользователя', error.status || 500);
        }
    }
    async update(id, updateUserDto, avatar) {
        try {
            const oldData = await this.prisma.user.findUnique({
                where: { id },
            });
            let avatarPath = null;
            if (avatar) {
                avatarPath = await this.fileService.createFile(file_service_1.FileType.IMAGE, avatar);
            }
            const newPassword = updateUserDto.password;
            if (newPassword) {
                const hashedPassword = await argon2.hash(newPassword);
                updateUserDto.password = hashedPassword;
            }
            const user = await this.prisma.user.update({
                where: { id },
                data: {
                    ...updateUserDto,
                    avatar: oldData.avatar,
                    password: updateUserDto.password ? newPassword : oldData.password,
                },
            });
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении пользователя', error.status || 500);
        }
    }
    async remove(id) {
        try {
            await this.prisma.user.delete({
                where: { id },
            });
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при удалении пользователя', error.status || 500);
        }
    }
    async findUserById(id) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id },
            });
            return user;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при получении пользователя', error.status || 500);
        }
    }
    async changeAvatar(avatar, userId) {
        try {
            if (!avatar) {
                throw new common_1.HttpException('Файл не найден', 400);
            }
            const avatarPath = await this.fileService.createFile(file_service_1.FileType.IMAGE, avatar);
            const user = await this.prisma.user.update({
                where: { id: userId },
                data: {
                    avatar: avatarPath,
                },
            });
            return user;
        }
        catch (error) {
            console.log(error);
            throw new common_1.HttpException(error.message || 'Ошибка при обновлении аватара', error.status || 500);
        }
    }
    async changePassword(userId, old, newPassword) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
            });
            if (!user) {
                throw new common_1.HttpException('Пользователь не найден', 404);
            }
            const isValid = await argon2.verify(user.password, old);
            if (!isValid) {
                throw new common_1.HttpException('Неверный пароль', 400);
            }
            const hashedPassword = await argon2.hash(newPassword);
            await this.prisma.user.update({
                where: { id: userId },
                data: {
                    password: hashedPassword,
                },
            });
        }
        catch (error) {
            console.log(error);
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, file_service_1.FileService, jwt_1.JwtService])
], UsersService);
//# sourceMappingURL=users.service.js.map