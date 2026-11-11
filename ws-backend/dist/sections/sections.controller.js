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
exports.SectionsAdminController = exports.SectionsOptionsController = exports.SectionsPublicController = void 0;
const common_1 = require("@nestjs/common");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const sections_service_1 = require("./sections.service");
let SectionsPublicController = class SectionsPublicController {
    constructor(sections) {
        this.sections = sections;
    }
    tree() { return this.sections.publicTree(); }
    redirects() { return this.sections.redirects(); }
};
exports.SectionsPublicController = SectionsPublicController;
__decorate([
    (0, common_1.Get)('public'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SectionsPublicController.prototype, "tree", null);
__decorate([
    (0, common_1.Get)('redirects'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SectionsPublicController.prototype, "redirects", null);
exports.SectionsPublicController = SectionsPublicController = __decorate([
    (0, common_1.Controller)('sections'),
    __metadata("design:paramtypes", [sections_service_1.SectionsService])
], SectionsPublicController);
let SectionsOptionsController = class SectionsOptionsController {
    constructor(sections) {
        this.sections = sections;
    }
    options() { return this.sections.subgroupOptions(); }
};
exports.SectionsOptionsController = SectionsOptionsController;
__decorate([
    (0, common_1.Get)('options'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('goods', 'Товары'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SectionsOptionsController.prototype, "options", null);
exports.SectionsOptionsController = SectionsOptionsController = __decorate([
    (0, common_1.Controller)('sections'),
    __metadata("design:paramtypes", [sections_service_1.SectionsService])
], SectionsOptionsController);
let SectionsAdminController = class SectionsAdminController {
    constructor(sections) {
        this.sections = sections;
    }
    tree() { return this.sections.adminTree(); }
    createCategory(body) { return this.sections.createCategory(body); }
    orderCategories(body) { return this.sections.orderCategories((body?.ids || []).map(Number)); }
    updateCategory(id, body) { return this.sections.updateCategory(id, body); }
    removeCategory(id) { return this.sections.removeCategory(id); }
    createSubgroup(id, body) { return this.sections.createSubgroup(id, body); }
    orderSubgroups(id, body) { return this.sections.orderSubgroups(id, (body?.ids || []).map(Number)); }
    autofill(id) { return this.sections.autofill(id); }
    updateSubgroup(id, body) { return this.sections.updateSubgroup(id, body); }
    removeSubgroup(id) { return this.sections.removeSubgroup(id); }
};
exports.SectionsAdminController = SectionsAdminController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "tree", null);
__decorate([
    (0, common_1.Post)('categories'),
    (0, staff_decorators_1.Audit)('Добавил раздел'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Put)('categories/order'),
    (0, staff_decorators_1.Audit)('Изменил порядок разделов'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "orderCategories", null);
__decorate([
    (0, common_1.Patch)('categories/:id'),
    (0, staff_decorators_1.Audit)('Изменил раздел'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    (0, staff_decorators_1.Audit)('Удалил раздел'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "removeCategory", null);
__decorate([
    (0, common_1.Post)('categories/:id/subgroups'),
    (0, staff_decorators_1.Audit)('Добавил подгруппу'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "createSubgroup", null);
__decorate([
    (0, common_1.Put)('categories/:id/subgroups/order'),
    (0, staff_decorators_1.Audit)('Изменил порядок подгрупп'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "orderSubgroups", null);
__decorate([
    (0, common_1.Post)('categories/:id/autofill'),
    (0, staff_decorators_1.Audit)('Разложил товары по подгруппам'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "autofill", null);
__decorate([
    (0, common_1.Patch)('subgroups/:id'),
    (0, staff_decorators_1.Audit)('Изменил подгруппу'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "updateSubgroup", null);
__decorate([
    (0, common_1.Delete)('subgroups/:id'),
    (0, staff_decorators_1.Audit)('Удалил подгруппу'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], SectionsAdminController.prototype, "removeSubgroup", null);
exports.SectionsAdminController = SectionsAdminController = __decorate([
    (0, common_1.Controller)('sections/admin'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('sections', 'Разделы и подгруппы'),
    __metadata("design:paramtypes", [sections_service_1.SectionsService])
], SectionsAdminController);
//# sourceMappingURL=sections.controller.js.map