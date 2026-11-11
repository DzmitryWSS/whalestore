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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma.service");
const argon2 = require("argon2");
const const_1 = require("../config/const");
const admin_token_1 = require("./admin-token");
let AuthService = class AuthService {
    constructor(prisma, jwtService, jwt) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.jwt = jwt;
    }
    async getTokens(userId, username) {
        const payload = { sub: userId, username, kind: admin_token_1.USER_TOKEN_KIND };
        const accessToken = await this.jwt.signAsync(payload, {
            secret: const_1.JWT_REFRESH_SECRET,
            expiresIn: '15m',
        });
        const refreshToken = await this.jwt.signAsync(payload, {
            secret: const_1.JWT_REFRESH_SECRET,
            expiresIn: '7d',
        });
        return { accessToken, refreshToken };
    }
    async validateAdmin(username, password) {
        try {
            const admin = await this.prisma.admin.findUnique({
                where: {
                    username: username,
                },
            });
            if (!admin) {
                return null;
            }
            const isPasswordValid = await argon2.verify(admin.password, password + "dsjkh82&(78");
            if (!isPasswordValid) {
                return null;
            }
            return admin;
        }
        catch (error) {
            console.log(error);
            throw error;
        }
    }
    async loginAdmin(username, password) {
        try {
            const admin = await this.validateAdmin(username, password);
            if (!admin) {
                return null;
            }
            if (!admin.active)
                return null;
            return {
                access_token: (0, admin_token_1.signAdminToken)(this.jwtService, admin),
                role: admin.role,
                name: admin.name || admin.username,
            };
        }
        catch (error) {
            console.log(error);
            return error.message;
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, jwt_1.JwtService, jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map