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
exports.UserGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const const_1 = require("../config/const");
const users_service_1 = require("../users/users.service");
const admin_token_1 = require("./admin-token");
let UserGuard = class UserGuard {
    constructor(jwtService, userService) {
        this.jwtService = jwtService;
        this.userService = userService;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = request.cookies['access_token'];
        if (!token) {
            throw new common_1.UnauthorizedException('No access token');
        }
        try {
            const payload = this.jwtService.verify(token, { secret: const_1.JWT_REFRESH_SECRET });
            if (!(0, admin_token_1.isUserTokenPayload)(payload))
                throw new common_1.UnauthorizedException('Token expired or invalid');
            const user = await this.userService.findUserById(payload.sub);
            if (!user) {
                throw new common_1.UnauthorizedException('User not found');
            }
            request.user = { sub: user.id, username: user.email };
            return true;
        }
        catch (error) {
            console.log('JWT Error:', error.message);
            throw new common_1.UnauthorizedException('Token expired or invalid');
        }
    }
};
exports.UserGuard = UserGuard;
exports.UserGuard = UserGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        users_service_1.UsersService])
], UserGuard);
//# sourceMappingURL=user.guard.js.map