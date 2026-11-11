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
exports.SettingsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const settings_keys_1 = require("./settings.keys");
let SettingsService = class SettingsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.cache = new Map();
    }
    async get(key, fallback = null) {
        const hit = this.cache.get(key);
        if (hit && Date.now() - hit.at < 15_000)
            return hit.value;
        const row = await this.prisma.siteSetting.findUnique({ where: { key } });
        const value = row ? row.value : fallback;
        this.cache.set(key, { at: Date.now(), value });
        return value;
    }
    async set(key, value, by) {
        const row = await this.prisma.siteSetting.upsert({ where: { key }, update: { value, updatedBy: by }, create: { key, value, updatedBy: by } });
        this.cache.delete(key);
        return row.value;
    }
    async publicAll() {
        const keys = Object.keys(settings_keys_1.SETTING_KEYS).filter(k => settings_keys_1.SETTING_KEYS[k].public);
        const rows = await this.prisma.siteSetting.findMany({ where: { key: { in: keys } } });
        const out = {};
        for (const r of rows)
            out[r.key] = (0, settings_keys_1.toPublic)(r.key, r.value);
        return out;
    }
};
exports.SettingsService = SettingsService;
exports.SettingsService = SettingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SettingsService);
//# sourceMappingURL=settings.service.js.map