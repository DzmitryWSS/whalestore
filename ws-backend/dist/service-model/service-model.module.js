"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceModelModule = void 0;
const common_1 = require("@nestjs/common");
const service_model_service_1 = require("./service-model.service");
const service_model_controller_1 = require("./service-model.controller");
const jwt_1 = require("@nestjs/jwt");
const admin_service_1 = require("../admin/admin.service");
const admin_module_1 = require("../admin/admin.module");
const auth_module_1 = require("../auth/auth.module");
let ServiceModelModule = class ServiceModelModule {
};
exports.ServiceModelModule = ServiceModelModule;
exports.ServiceModelModule = ServiceModelModule = __decorate([
    (0, common_1.Module)({
        imports: [
            admin_module_1.AdminModule,
            auth_module_1.AuthModule
        ],
        controllers: [service_model_controller_1.ServiceModelController],
        providers: [service_model_service_1.ServiceModelService, jwt_1.JwtService, admin_service_1.AdminService],
    })
], ServiceModelModule);
//# sourceMappingURL=service-model.module.js.map