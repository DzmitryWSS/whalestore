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
exports.CrmController = void 0;
const common_1 = require("@nestjs/common");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const crm_dto_1 = require("./crm.dto");
const crm_service_1 = require("./crm.service");
const who = (req) => req.admin.name || req.admin.username;
let CrmController = class CrmController {
    constructor(crm) {
        this.crm = crm;
    }
    leads(status, type) { return this.crm.leads(status, type); }
    lead(id) { return this.crm.lead(id); }
    patchLead(id, dto, req) { return this.crm.patchLead(id, dto, who(req)); }
    leadNote(id, dto, req) { return this.crm.addNote(id, dto.text, who(req)); }
    toOrder(id, req) { return this.crm.leadToOrder(id, who(req)); }
    orders(status) { return this.crm.orders(status); }
    order(id) { return this.crm.order(id); }
    patchOrder(id, dto, req) { return this.crm.patchOrder(id, dto, who(req)); }
    orderNote(id, dto, req) { return this.crm.addNote(id, dto.text, who(req)).then(() => this.crm.order(id)); }
    customers(q) { return this.crm.customers(q || ''); }
    customer(phone) { return this.crm.customer(phone); }
    note(phone, dto) { return this.crm.setNote(phone, dto); }
    dashboard() { return this.crm.dashboard(); }
    reports(days) { return this.crm.reports(+days || 30); }
};
exports.CrmController = CrmController;
__decorate([
    (0, common_1.Get)('leads'),
    (0, staff_decorators_1.Section)('leads', 'Заявки'),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "leads", null);
__decorate([
    (0, common_1.Get)('leads/:id'),
    (0, staff_decorators_1.Section)('leads', 'Заявки'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "lead", null);
__decorate([
    (0, common_1.Patch)('leads/:id'),
    (0, staff_decorators_1.Section)('leads', 'Заявки'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, crm_dto_1.LeadPatchDto, Object]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "patchLead", null);
__decorate([
    (0, common_1.Post)('leads/:id/notes'),
    (0, staff_decorators_1.Section)('leads', 'Заявки'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, crm_dto_1.NoteDto, Object]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "leadNote", null);
__decorate([
    (0, common_1.Post)('leads/:id/to-order'),
    (0, staff_decorators_1.Section)('leads', 'Заявки'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "toOrder", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "orders", null);
__decorate([
    (0, common_1.Get)('orders/:id'),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "order", null);
__decorate([
    (0, common_1.Patch)('orders/:id'),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, crm_dto_1.OrderPatchDto, Object]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "patchOrder", null);
__decorate([
    (0, common_1.Post)('orders/:id/notes'),
    (0, staff_decorators_1.Section)('orders', 'Заказы'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, crm_dto_1.NoteDto, Object]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "orderNote", null);
__decorate([
    (0, common_1.Get)('customers'),
    (0, staff_decorators_1.Section)('customers', 'Клиенты'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "customers", null);
__decorate([
    (0, common_1.Get)('customers/:phone'),
    (0, staff_decorators_1.Section)('customers', 'Клиенты'),
    __param(0, (0, common_1.Param)('phone')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "customer", null);
__decorate([
    (0, common_1.Patch)('customers/:phone/note'),
    (0, staff_decorators_1.Section)('customers', 'Клиенты'),
    __param(0, (0, common_1.Param)('phone')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, crm_dto_1.CustomerNoteDto]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "note", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, staff_decorators_1.Section)('dash', 'Обзор'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "dashboard", null);
__decorate([
    (0, common_1.Get)('reports'),
    (0, staff_decorators_1.Section)('reports', 'Отчёты'),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CrmController.prototype, "reports", null);
exports.CrmController = CrmController = __decorate([
    (0, common_1.Controller)('crm'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    __metadata("design:paramtypes", [crm_service_1.CrmService])
], CrmController);
//# sourceMappingURL=crm.controller.js.map