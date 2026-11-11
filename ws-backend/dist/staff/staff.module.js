"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const audit_interceptor_1 = require("./audit.interceptor");
const audit_service_1 = require("./audit.service");
const staff_controller_1 = require("./staff.controller");
const staff_guard_1 = require("./staff.guard");
let StaffModule = class StaffModule {
};
exports.StaffModule = StaffModule;
exports.StaffModule = StaffModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [jwt_1.JwtModule.register({})],
        controllers: [staff_controller_1.StaffController],
        providers: [staff_guard_1.StaffGuard, audit_service_1.AuditService, audit_interceptor_1.AuditInterceptor],
        exports: [staff_guard_1.StaffGuard, audit_service_1.AuditService, audit_interceptor_1.AuditInterceptor, jwt_1.JwtModule],
    })
], StaffModule);
//# sourceMappingURL=staff.module.js.map