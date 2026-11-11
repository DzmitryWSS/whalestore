"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductModule = void 0;
const common_1 = require("@nestjs/common");
const product_service_1 = require("./product.service");
const product_controller_1 = require("./product.controller");
const admin_service_1 = require("../admin/admin.service");
const jwt_1 = require("@nestjs/jwt");
const file_service_1 = require("../file/file.service");
const auth_module_1 = require("../auth/auth.module");
const admin_module_1 = require("../admin/admin.module");
const bot_service_1 = require("../bot/bot.service");
const bot2_service_1 = require("../bot/bot2.service");
let ProductModule = class ProductModule {
};
exports.ProductModule = ProductModule;
exports.ProductModule = ProductModule = __decorate([
    (0, common_1.Module)({
        imports: [
            admin_module_1.AdminModule,
            auth_module_1.AuthModule
        ],
        controllers: [product_controller_1.ProductController],
        providers: [product_service_1.ProductService, admin_service_1.AdminService, jwt_1.JwtService, file_service_1.FileService, bot_service_1.OrderService, bot2_service_1.OrderService2],
    })
], ProductModule);
//# sourceMappingURL=product.module.js.map