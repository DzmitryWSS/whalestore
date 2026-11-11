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
exports.SettingsController = void 0;
const common_1 = require("@nestjs/common");
const audit_service_1 = require("../staff/audit.service");
const sections_1 = require("../staff/sections");
const staff_guard_1 = require("../staff/staff.guard");
const settings_keys_1 = require("./settings.keys");
const settings_service_1 = require("./settings.service");
const SETTING_LABEL = { price: 'наценки и оплата', tradein: 'суммы трейд-ина', svc: 'услуги', content: 'тексты и контакты', home: 'витрина', delivery: 'доставка', faq: 'вопросы и ответы', bot: 'консультант', seo: 'SEO', legal: 'документы и реквизиты', repair: 'ремонт', so: 'под заказ', tg: 'прайсы из Telegram', notify: 'заявки в Telegram', exports: 'выгрузки', feeds: 'источники каталога' };
let SettingsController = class SettingsController {
    constructor(settings, audit) {
        this.settings = settings;
        this.audit = audit;
    }
    publicAll() {
        return this.settings.publicAll();
    }
    async publicOne(key) {
        if (!settings_keys_1.SETTING_KEYS[key]?.public)
            throw new common_1.NotFoundException();
        return (0, settings_keys_1.toPublic)(key, await this.settings.get(key));
    }
    async one(key, req) {
        const def = settings_keys_1.SETTING_KEYS[key];
        if (!def)
            throw new common_1.NotFoundException();
        if (!(0, sections_1.canAccess)(req.admin.role, def.section))
            throw new common_1.ForbiddenException('Нет доступа к этому разделу');
        return this.settings.get(key);
    }
    async save(key, body, req) {
        const def = settings_keys_1.SETTING_KEYS[key];
        if (!def)
            throw new common_1.NotFoundException();
        if (!(0, sections_1.canAccess)(req.admin.role, def.section))
            throw new common_1.ForbiddenException('Нет доступа к этому разделу');
        if (body?.value === undefined || body.value === null || typeof body.value !== 'object')
            throw new common_1.BadRequestException('Ожидается { value: объект или массив }');
        const value = await this.settings.set(key, body.value, req.admin.username);
        await this.audit.log(req.admin.name || req.admin.username, sections_1.SECTION_TITLES[def.section] || def.section, `Сохранил настройки: ${SETTING_LABEL[key] || key}`);
        return value;
    }
};
exports.SettingsController = SettingsController;
__decorate([
    (0, common_1.Get)('public'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SettingsController.prototype, "publicAll", null);
__decorate([
    (0, common_1.Get)('public/:key'),
    __param(0, (0, common_1.Param)('key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SettingsController.prototype, "publicOne", null);
__decorate([
    (0, common_1.Get)(':key'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SettingsController.prototype, "one", null);
__decorate([
    (0, common_1.Put)(':key'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], SettingsController.prototype, "save", null);
exports.SettingsController = SettingsController = __decorate([
    (0, common_1.Controller)('settings'),
    __metadata("design:paramtypes", [settings_service_1.SettingsService, audit_service_1.AuditService])
], SettingsController);
//# sourceMappingURL=settings.controller.js.map