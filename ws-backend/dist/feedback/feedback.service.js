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
exports.FeedbackService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const lead_service_1 = require("../lead/lead.service");
let FeedbackService = class FeedbackService {
    constructor(prisma, leads) {
        this.prisma = prisma;
        this.leads = leads;
        this.hits = new Map();
    }
    limit(ip, max = 6) {
        const now = Date.now();
        const list = (this.hits.get(ip) || []).filter(t => now - t < 60_000);
        if (list.length >= max)
            throw new common_1.HttpException('Слишком часто, попробуйте через минуту', common_1.HttpStatus.TOO_MANY_REQUESTS);
        list.push(now);
        this.hits.set(ip, list);
    }
    async createReview(dto, ip) {
        if (dto.website)
            return { ok: true };
        this.limit(`rv:${ip}`);
        await this.prisma.review.create({ data: { productName: dto.productName, productSlug: dto.productSlug || null, author: dto.author, rating: dto.rating, text: dto.text } });
        return { ok: true, message: 'Спасибо! Отзыв появится после проверки.' };
    }
    publishedReviews(slug, take = 20) {
        return this.prisma.review.findMany({ where: { status: 'PUBLISHED', ...(slug ? { productSlug: slug } : {}) }, orderBy: { createdAt: 'desc' }, take: Math.min(take, 100) });
    }
    reviews(status) {
        return this.prisma.review.findMany({ where: status ? { status: status } : {}, orderBy: { createdAt: 'desc' }, take: 300 });
    }
    moderateReview(id, dto) {
        return this.prisma.review.update({ where: { id }, data: { status: dto.status, reply: dto.reply } });
    }
    removeReview(id) {
        return this.prisma.review.delete({ where: { id } }).then(() => ({ ok: true }));
    }
    async createQuestion(dto, ip) {
        if (dto.website)
            return { ok: true };
        this.limit(`qa:${ip}`);
        await this.prisma.question.create({ data: { productName: dto.productName, productSlug: dto.productSlug || null, question: dto.question } });
        await this.leads.create({ type: 'QA', name: dto.name, phone: dto.phone, consent: !!dto.phone, rows: [{ k: 'Товар', v: dto.productName }, { k: 'Вопрос', v: dto.question }, ...(dto.name ? [{ k: 'Имя', v: dto.name }] : []), ...(dto.phone ? [{ k: 'Телефон', v: dto.phone }] : [])] }, ip).catch(() => undefined);
        return { ok: true, message: 'Спасибо! Ответим в ближайшее время.' };
    }
    publishedQuestions(slug, take = 20) {
        return this.prisma.question.findMany({ where: { status: 'PUBLISHED', ...(slug ? { productSlug: slug } : {}) }, orderBy: { createdAt: 'desc' }, take: Math.min(take, 100) });
    }
    questions(status) {
        return this.prisma.question.findMany({ where: status ? { status: status } : {}, orderBy: { createdAt: 'desc' }, take: 300 });
    }
    moderateQuestion(id, dto) {
        return this.prisma.question.update({ where: { id }, data: { status: dto.status, answer: dto.answer } });
    }
    removeQuestion(id) {
        return this.prisma.question.delete({ where: { id } }).then(() => ({ ok: true }));
    }
    async createWatch(dto, ip) {
        if (dto.website)
            return { ok: true };
        this.limit(`wt:${ip}`);
        const dup = await this.prisma.watchSub.findFirst({ where: { kind: dto.kind, productName: dto.productName, variant: dto.variant || '', phone: dto.phone, done: false } });
        if (!dup) {
            await this.prisma.watchSub.create({ data: { kind: dto.kind, productName: dto.productName, productSlug: dto.productSlug || null, variant: dto.variant || '', phone: dto.phone } });
        }
        return { ok: true, message: dto.kind === 'STOCK' ? 'Сообщим, когда товар появится' : 'Сообщим, когда цена снизится' };
    }
    watches(done) {
        return this.prisma.watchSub.findMany({ where: done === undefined ? {} : { done: done === 'true' }, orderBy: { createdAt: 'desc' }, take: 500 });
    }
    setWatchDone(id, done) {
        return this.prisma.watchSub.update({ where: { id }, data: { done } });
    }
    removeWatch(id) {
        return this.prisma.watchSub.delete({ where: { id } }).then(() => ({ ok: true }));
    }
};
exports.FeedbackService = FeedbackService;
exports.FeedbackService = FeedbackService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, lead_service_1.LeadService])
], FeedbackService);
//# sourceMappingURL=feedback.service.js.map