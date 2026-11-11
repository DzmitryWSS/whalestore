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
exports.StaffGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const jwt_1 = require("@nestjs/jwt");
const admin_token_1 = require("../auth/admin-token");
const prisma_service_1 = require("../prisma.service");
const sections_1 = require("./sections");
let StaffGuard = class StaffGuard {
    constructor(jwt, prisma, reflector) {
        this.jwt = jwt;
        this.prisma = prisma;
        this.reflector = reflector;
    }
    async canActivate(ctx) {
        const req = ctx.switchToHttp().getRequest();
        const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
        if (!token)
            throw new common_1.UnauthorizedException();
        let payload;
        try {
            payload = await (0, admin_token_1.verifyAdminToken)(this.jwt, token);
        }
        catch {
            throw new common_1.UnauthorizedException('Сессия истекла');
        }
        const admin = payload?.username ? await this.prisma.admin.findUnique({ where: { username: payload.username } }) : null;
        if (!admin || !admin.active)
            throw new common_1.UnauthorizedException();
        const sec = this.reflector.getAllAndOverride('admin:section', [ctx.getHandler(), ctx.getClass()]);
        if (!(0, sections_1.canAccess)(admin.role, sec?.key))
            throw new common_1.ForbiddenException('Нет доступа к этому разделу');
        req.admin = admin;
        return true;
    }
};
exports.StaffGuard = StaffGuard;
exports.StaffGuard = StaffGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService, prisma_service_1.PrismaService, core_1.Reflector])
], StaffGuard);
//# sourceMappingURL=staff.guard.js.map