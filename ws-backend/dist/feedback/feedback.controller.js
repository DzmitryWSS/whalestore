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
exports.WatchController = exports.QuestionController = exports.ReviewController = void 0;
const common_1 = require("@nestjs/common");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const feedback_dto_1 = require("./feedback.dto");
const feedback_service_1 = require("./feedback.service");
const client_ip_1 = require("../common/client-ip");
const ipOf = (req) => (0, client_ip_1.clientIp)(req);
let ReviewController = class ReviewController {
    constructor(f) {
        this.f = f;
    }
    published(slug, limit) { return this.f.publishedReviews(slug, +limit || 20); }
    create(dto, req) { return this.f.createReview(dto, ipOf(req)); }
    all(status) { return this.f.reviews(status); }
    moderate(id, dto) { return this.f.moderateReview(id, dto); }
    remove(id) { return this.f.removeReview(id); }
};
exports.ReviewController = ReviewController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('slug')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "published", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [feedback_dto_1.ReviewDto, Object]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('reviews', 'Отзывы и вопросы'),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "all", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('reviews', 'Отзывы и вопросы'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, feedback_dto_1.ModerateDto]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "moderate", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('reviews', 'Отзывы и вопросы'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "remove", null);
exports.ReviewController = ReviewController = __decorate([
    (0, common_1.Controller)('review'),
    __metadata("design:paramtypes", [feedback_service_1.FeedbackService])
], ReviewController);
let QuestionController = class QuestionController {
    constructor(f) {
        this.f = f;
    }
    published(slug, limit) { return this.f.publishedQuestions(slug, +limit || 20); }
    create(dto, req) { return this.f.createQuestion(dto, ipOf(req)); }
    all(status) { return this.f.questions(status); }
    moderate(id, dto) { return this.f.moderateQuestion(id, dto); }
    remove(id) { return this.f.removeQuestion(id); }
};
exports.QuestionController = QuestionController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('slug')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], QuestionController.prototype, "published", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [feedback_dto_1.QuestionDto, Object]),
    __metadata("design:returntype", void 0)
], QuestionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('reviews', 'Отзывы и вопросы'),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QuestionController.prototype, "all", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('reviews', 'Отзывы и вопросы'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, feedback_dto_1.ModerateDto]),
    __metadata("design:returntype", void 0)
], QuestionController.prototype, "moderate", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('reviews', 'Отзывы и вопросы'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QuestionController.prototype, "remove", null);
exports.QuestionController = QuestionController = __decorate([
    (0, common_1.Controller)('question'),
    __metadata("design:paramtypes", [feedback_service_1.FeedbackService])
], QuestionController);
let WatchController = class WatchController {
    constructor(f) {
        this.f = f;
    }
    create(dto, req) { return this.f.createWatch(dto, ipOf(req)); }
    list(done) { return this.f.watches(done); }
    done(id, dto) { return this.f.setWatchDone(id, dto.done); }
    remove(id) { return this.f.removeWatch(id); }
};
exports.WatchController = WatchController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [feedback_dto_1.WatchDto, Object]),
    __metadata("design:returntype", void 0)
], WatchController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, staff_decorators_1.Section)('watch', 'Ждут товар'),
    __param(0, (0, common_1.Query)('done')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WatchController.prototype, "list", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('watch', 'Ждут товар'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, feedback_dto_1.WatchPatchDto]),
    __metadata("design:returntype", void 0)
], WatchController.prototype, "done", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    (0, staff_decorators_1.Section)('watch', 'Ждут товар'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WatchController.prototype, "remove", null);
exports.WatchController = WatchController = __decorate([
    (0, common_1.Controller)('watch'),
    __metadata("design:paramtypes", [feedback_service_1.FeedbackService])
], WatchController);
//# sourceMappingURL=feedback.controller.js.map