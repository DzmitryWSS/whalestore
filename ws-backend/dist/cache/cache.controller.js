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
exports.CacheController = void 0;
const common_1 = require("@nestjs/common");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const cache_service_1 = require("./cache.service");
let CacheController = class CacheController {
    constructor(cache) {
        this.cache = cache;
    }
    status() { return this.cache.status(); }
    clear(body, req) {
        return this.cache.clear(Array.isArray(body?.scopes) ? body.scopes : undefined, 'manual', req.admin.name || req.admin.username);
    }
};
exports.CacheController = CacheController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CacheController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('clear'),
    (0, staff_decorators_1.Audit)('Очистил кэш сайта'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], CacheController.prototype, "clear", null);
exports.CacheController = CacheController = __decorate([
    (0, common_1.Controller)('cache'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('cache', 'Кэш сайта'),
    __metadata("design:paramtypes", [cache_service_1.CacheService])
], CacheController);
//# sourceMappingURL=cache.controller.js.map