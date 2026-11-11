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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const jwt_1 = require("@nestjs/jwt");
const common_2 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const admin_token_1 = require("./admin-token");
const rate_limit_1 = require("../common/rate-limit");
let AuthController = class AuthController {
    constructor(authService, jwt, userService) {
        this.authService = authService;
        this.jwt = jwt;
        this.userService = userService;
    }
    async refresh(req, res) {
        const refreshToken = (req.cookies?.refresh_token || '').trim();
        if (!refreshToken) {
            throw new common_2.UnauthorizedException('No refresh token');
        }
        try {
            const payload = await this.jwt.verifyAsync(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET,
            });
            if (!(0, admin_token_1.isUserTokenPayload)(payload))
                throw new common_2.UnauthorizedException('Invalid refresh token');
            const { accessToken, refreshToken: newRefreshToken } = await this.authService.getTokens(payload.sub, payload.username);
            res.cookie('access_token', accessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 15 * 60 * 1000,
            });
            res.cookie('refresh_token', newRefreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            const user = await this.userService.findUserById(payload.sub);
            return user;
        }
        catch (err) {
            throw new common_2.UnauthorizedException('Invalid refresh token');
        }
    }
    async loginAdmin(body) {
        const result = await this.authService.loginAdmin(body.username, body.password);
        return result;
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('refresh'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.UseGuards)(rate_limit_1.RateLimitGuard),
    (0, rate_limit_1.RateLimit)({ name: 'admin-login-ip', limit: 20, windowSec: 600, by: 'ip' }, { name: 'admin-login-user', limit: 30, windowSec: 600, by: { body: 'username' } }),
    (0, common_1.Post)('login-admin'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "loginAdmin", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService, jwt_1.JwtService, users_service_1.UsersService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map