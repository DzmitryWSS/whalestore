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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotifyController = void 0;
const common_1 = require("@nestjs/common");
const settings_service_1 = require("../settings/settings.service");
const audit_interceptor_1 = require("../staff/audit.interceptor");
const staff_decorators_1 = require("../staff/staff.decorators");
const staff_guard_1 = require("../staff/staff.guard");
const lead_telegram_service_1 = require("./lead-telegram.service");
const stamp = () => new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
let NotifyController = class NotifyController {
    constructor(settings, tg) {
        this.settings = settings;
        this.tg = tg;
    }
    async test() {
        const n = (await this.settings.get('notify')) || {};
        const t = n.same ? ((await this.settings.get('tg')) || {}) : n;
        const token = t.token || undefined;
        const chat = t.chat || n.chat || undefined;
        if (!chat)
            throw new common_1.BadRequestException('Укажите ID группы');
        const text = this.tg.buildText('ORDER', [{ k: 'Клиент', v: 'Тест' }, { k: 'Телефон', v: '+7 000 000-00-00' }, { k: 'Комментарий', v: 'Проверка подключения из админки' }], { number: 'TEST' });
        try {
            await this.tg.send('test', text, { token, chat: String(chat), buttons: false });
            await this.settings.set('notify', { ...n, connected: true, chat, log: [{ t: stamp(), s: 'Тестовое сообщение доставлено' }, ...(n.log || [])].slice(0, 30) });
            return { ok: true };
        }
        catch (e) {
            const msg = String(e?.response?.body?.description || e?.message || e);
            await this.settings.set('notify', { ...n, connected: false, log: [{ t: stamp(), s: `Ошибка: ${msg}` }, ...(n.log || [])].slice(0, 30) });
            throw new common_1.BadRequestException(`Telegram: ${msg}`);
        }
    }
};
exports.NotifyController = NotifyController;
__decorate([
    (0, common_1.Post)('test'),
    (0, staff_decorators_1.Section)('notify', 'Заявки в Telegram'),
    (0, staff_decorators_1.Audit)('Проверка подключения Telegram'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], NotifyController.prototype, "test", null);
exports.NotifyController = NotifyController = __decorate([
    (0, common_1.Controller)('notify'),
    (0, common_1.UseGuards)(staff_guard_1.StaffGuard),
    (0, common_1.UseInterceptors)(audit_interceptor_1.AuditInterceptor),
    __metadata("design:paramtypes", [settings_service_1.SettingsService, lead_telegram_service_1.LeadTelegramService])
], NotifyController);
//# sourceMappingURL=notify.controller.js.map