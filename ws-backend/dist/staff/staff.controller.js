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
exports.StaffController = void 0;
const common_1 = require("@nestjs/common");
const argon2 = require("argon2");
const class_validator_1 = require("class-validator");
const prisma_service_1 = require("../prisma.service");
const audit_interceptor_1 = require("./audit.interceptor");
const audit_service_1 = require("./audit.service");
const staff_decorators_1 = require("./staff.decorators");
const staff_guard_1 = require("./staff.guard");
const sections_1 = require("./sections");
class CreateStaffDto {
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(80),
    __metadata("design:type", String)
], CreateStaffDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(3),
    (0, class_validator_1.MaxLength)(80),
    __metadata("design:type", String)
], CreateStaffDto.prototype, "username", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateStaffDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['OWNER', 'MANAGER', 'CONTENT']),
    __metadata("design:type", String)
], CreateStaffDto.prototype, "role", void 0);
class UpdateStaffDto {
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(80),
    __metadata("design:type", String)
], UpdateStaffDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['OWNER', 'MANAGER', 'CONTENT']),
    __metadata("design:type", String)
], UpdateStaffDto.prototype, "role", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateStaffDto.prototype, "active", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], UpdateStaffDto.prototype, "password", void 0);
const safe = (a) => ({ id: a.id, name: a.name || a.username, username: a.username, role: a.role, active: a.active, createdAt: a.createdAt });
const PWD_SALT = 'dsjkh82&(78';
let StaffController = class StaffController {
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    me(req) {
        const a = req.admin;
        return { ...safe(a), sections: a.role === 'OWNER' ? '*' : sections_1.ROLE_SECTIONS[a.role] || [] };
    }
    async names() {
        return (await this.prisma.admin.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } })).map(a => a.name || a.username);
    }
    async list() {
        return (await this.prisma.admin.findMany({ orderBy: { createdAt: 'asc' } })).map(safe);
    }
    async create(dto) {
        if (await this.prisma.admin.findUnique({ where: { username: dto.username } }))
            throw new common_1.BadRequestException('Такой логин уже есть');
        const a = await this.prisma.admin.create({ data: { name: dto.name, username: dto.username, role: dto.role, password: await argon2.hash(dto.password + PWD_SALT) } });
        return safe(a);
    }
    async update(id, dto, req) {
        const cur = await this.prisma.admin.findUnique({ where: { id } });
        if (!cur)
            throw new common_1.NotFoundException();
        if (cur.role === 'OWNER' && (dto.role && dto.role !== 'OWNER' || dto.active === false)) {
            const owners = await this.prisma.admin.count({ where: { role: 'OWNER', active: true } });
            if (owners <= 1)
                throw new common_1.BadRequestException('Нужен хотя бы один активный владелец');
        }
        const data = { name: dto.name, role: dto.role, active: dto.active };
        if (dto.password)
            data.password = await argon2.hash(dto.password + PWD_SALT);
        return safe(await this.prisma.admin.update({ where: { id }, data }));
    }
    async remove(id, req) {
        const cur = await this.prisma.admin.findUnique({ where: { id } });
        if (!cur)
            throw new common_1.NotFoundException();
        if (cur.id === req.admin.id)
            throw new common_1.BadRequestException('Себя удалить нельзя');
        if (cur.role === 'OWNER' && (await this.prisma.admin.count({ where: { role: 'OWNER', active: true } })) <= 1)
            throw new common_1.BadRequestException('Нужен хотя бы один владелец');
        await this.prisma.admin.delete({ where: { id } });
        return { ok: true };
    }
    journal(q, limit) {
        return this.audit.list(q || '', +limit || 200);
    }
};
exports.StaffController = StaffController;
__decorate([
    (0, common_1.Get)('staff/me'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "me", null);
__decorate([
    (0, common_1.Get)('staff/names'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "names", null);
__decorate([
    (0, common_1.Get)('staff'),
    (0, staff_decorators_1.Section)('users', 'Сотрудники и роли'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('staff'),
    (0, staff_decorators_1.Section)('users', 'Сотрудники и роли'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStaffDto]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)('staff/:id'),
    (0, staff_decorators_1.Section)('users', 'Сотрудники и роли'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateStaffDto, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('staff/:id'),
    (0, staff_decorators_1.Section)('users', 'Сотрудники и роли'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)('audit'),
    (0, staff_decorators_1.Section)('audit', 'Журнал изменений'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "journal", null);
exports.StaffController = StaffController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, audit_service_1.AuditService])
], StaffController);
//# sourceMappingURL=staff.controller.js.map