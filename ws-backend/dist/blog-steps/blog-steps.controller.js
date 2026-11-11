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
exports.BlogStepsController = void 0;
const common_1 = require("@nestjs/common");
const blog_steps_service_1 = require("./blog-steps.service");
const create_blog_step_dto_1 = require("./dto/create-blog-step.dto");
const update_blog_step_dto_1 = require("./dto/update-blog-step.dto");
const admin_guard_1 = require("../auth/admin.guard");
let BlogStepsController = class BlogStepsController {
    constructor(blogStepsService) {
        this.blogStepsService = blogStepsService;
    }
    create(createBlogStepDto) {
        return this.blogStepsService.create(createBlogStepDto);
    }
    findAll() {
        return this.blogStepsService.findAll();
    }
    findOne(id) {
        return this.blogStepsService.findOne(id);
    }
    update(id, updateBlogStepDto) {
        return this.blogStepsService.update(id, updateBlogStepDto);
    }
    remove(id) {
        return this.blogStepsService.remove(id);
    }
};
exports.BlogStepsController = BlogStepsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_blog_step_dto_1.CreateBlogStepDto]),
    __metadata("design:returntype", void 0)
], BlogStepsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BlogStepsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BlogStepsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_blog_step_dto_1.UpdateBlogStepDto]),
    __metadata("design:returntype", void 0)
], BlogStepsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(admin_guard_1.AdminGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BlogStepsController.prototype, "remove", null);
exports.BlogStepsController = BlogStepsController = __decorate([
    (0, common_1.Controller)('blog-steps'),
    __metadata("design:paramtypes", [blog_steps_service_1.BlogStepsService])
], BlogStepsController);
//# sourceMappingURL=blog-steps.controller.js.map