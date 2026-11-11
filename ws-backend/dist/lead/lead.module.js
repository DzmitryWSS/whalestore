"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const admin_module_1 = require("../admin/admin.module");
const admin_service_1 = require("../admin/admin.service");
const auth_module_1 = require("../auth/auth.module");
const marketing_module_1 = require("../marketing/marketing.module");
const notify_controller_1 = require("./notify.controller");
const lead_controller_1 = require("./lead.controller");
const lead_service_1 = require("./lead.service");
const lead_telegram_service_1 = require("./lead-telegram.service");
let LeadModule = class LeadModule {
};
exports.LeadModule = LeadModule;
exports.LeadModule = LeadModule = __decorate([
    (0, common_1.Module)({
        imports: [admin_module_1.AdminModule, auth_module_1.AuthModule, marketing_module_1.MarketingModule],
        controllers: [lead_controller_1.LeadController, notify_controller_1.NotifyController],
        providers: [lead_service_1.LeadService, lead_telegram_service_1.LeadTelegramService, admin_service_1.AdminService, jwt_1.JwtService],
        exports: [lead_service_1.LeadService, lead_telegram_service_1.LeadTelegramService],
    })
], LeadModule);
//# sourceMappingURL=lead.module.js.map