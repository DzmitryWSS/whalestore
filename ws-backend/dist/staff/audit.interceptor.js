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
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const rxjs_1 = require("rxjs");
const audit_service_1 = require("./audit.service");
const VERB = { POST: 'Создал', PUT: 'Изменил', PATCH: 'Изменил', DELETE: 'Удалил' };
let AuditInterceptor = class AuditInterceptor {
    constructor(audit, reflector) {
        this.audit = audit;
        this.reflector = reflector;
    }
    intercept(ctx, next) {
        const req = ctx.switchToHttp().getRequest();
        if (!VERB[req.method])
            return next.handle();
        const sec = this.reflector.getAllAndOverride('admin:section', [ctx.getHandler(), ctx.getClass()]);
        const msg = this.reflector.get('admin:audit', ctx.getHandler());
        return next.handle().pipe((0, rxjs_1.tap)(() => {
            if (!sec || !req.admin)
                return;
            this.audit.log(req.admin.name || req.admin.username, sec.title, msg || `${VERB[req.method]}: ${req.method} ${String(req.originalUrl).split('?')[0].replace(/^\/api/, '')}`);
        }));
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [audit_service_1.AuditService, core_1.Reflector])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map