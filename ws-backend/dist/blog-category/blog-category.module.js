"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlogCategoryModule = void 0;
const common_1 = require("@nestjs/common");
const blog_category_service_1 = require("./blog-category.service");
const blog_category_controller_1 = require("./blog-category.controller");
const admin_module_1 = require("../admin/admin.module");
const auth_module_1 = require("../auth/auth.module");
const jwt_1 = require("@nestjs/jwt");
const admin_service_1 = require("../admin/admin.service");
let BlogCategoryModule = class BlogCategoryModule {
};
exports.BlogCategoryModule = BlogCategoryModule;
exports.BlogCategoryModule = BlogCategoryModule = __decorate([
    (0, common_1.Module)({
        imports: [
            admin_module_1.AdminModule,
            auth_module_1.AuthModule
        ],
        controllers: [blog_category_controller_1.BlogCategoryController],
        providers: [blog_category_service_1.BlogCategoryService, jwt_1.JwtService, admin_service_1.AdminService],
    })
], BlogCategoryModule);
//# sourceMappingURL=blog-category.module.js.map