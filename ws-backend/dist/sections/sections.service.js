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
exports.SectionsService = exports.SYSTEM_SLUGS = exports.subgroupPath = exports.categoryPath = void 0;
const common_1 = require("@nestjs/common");
const helpers_1 = require("../config/helpers");
const prisma_service_1 = require("../prisma.service");
const categoryPath = (slug) => (slug === 'aksessuary' ? '/accessories' : `/catalog/${slug}`);
exports.categoryPath = categoryPath;
const subgroupPath = (catSlug, subSlug) => `${(0, exports.categoryPath)(catSlug)}/${subSlug}`;
exports.subgroupPath = subgroupPath;
exports.SYSTEM_SLUGS = ['smartfony', 'planshety', 'noutbuki', 'naushniki', 'smart-chasy', 'aksessuary', 'bu'];
const words = (keywords) => String(keywords || '').split(/[,;\n]/).map(w => w.trim().toLowerCase()).filter(Boolean);
let SectionsService = class SectionsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async adminTree() {
        const [cats, byCat, bySub] = await Promise.all([
            this.prisma.category.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }], include: { subgroups: { orderBy: [{ order: 'asc' }, { id: 'asc' }] } } }),
            this.prisma.product.groupBy({ by: ['categoryId'], _count: { _all: true } }),
            this.prisma.product.groupBy({ by: ['subgroupId'], where: { subgroupId: { not: null } }, _count: { _all: true } }),
        ]);
        const catCount = new Map(byCat.map(r => [r.categoryId, r._count._all]));
        const subCount = new Map(bySub.map(r => [r.subgroupId, r._count._all]));
        return cats.map(c => {
            const total = catCount.get(c.id) || 0;
            const subgroups = c.subgroups.map(s => ({ ...s, count: subCount.get(s.id) || 0 }));
            const assigned = subgroups.reduce((a, s) => a + s.count, 0);
            return { ...c, locked: exports.SYSTEM_SLUGS.includes(c.slug || ''), count: total, noSub: Math.max(total - assigned, 0), subgroups };
        });
    }
    async publicTree() {
        const cats = await this.prisma.category.findMany({
            orderBy: [{ order: 'asc' }, { id: 'asc' }],
            include: { subgroups: { where: { hidden: false }, orderBy: [{ order: 'asc' }, { id: 'asc' }] } },
        });
        return cats.map(c => ({
            id: c.id, name: c.name, slug: c.slug, icon: c.icon, hidden: c.hidden, allLabel: c.allLabel || '',
            subgroups: c.subgroups.map(s => ({ id: s.id, name: s.name, slug: s.slug, keywords: s.keywords })),
        }));
    }
    subgroupOptions() {
        return this.prisma.subgroup.findMany({ orderBy: [{ categoryId: 'asc' }, { order: 'asc' }, { id: 'asc' }], select: { id: true, categoryId: true, name: true, hidden: true } });
    }
    redirects() {
        return this.prisma.slugRedirect.findMany({ select: { from: true, to: true } });
    }
    async addRedirect(from, to) {
        if (!from || from === to)
            return;
        await this.prisma.slugRedirect.updateMany({ where: { to: from }, data: { to } });
        await this.prisma.slugRedirect.deleteMany({ where: { from: to } });
        await this.prisma.slugRedirect.upsert({ where: { from }, update: { to }, create: { from, to } });
    }
    async freeCategorySlug(base, exceptId) {
        let slug = base || 'razdel', n = 2;
        while (await this.prisma.category.findFirst({ where: { slug, ...(exceptId ? { id: { not: exceptId } } : {}) } }))
            slug = `${base}-${n++}`;
        return slug;
    }
    async freeSubSlug(categoryId, base, exceptId) {
        let slug = base || 'podgruppa', n = 2;
        while (await this.prisma.subgroup.findFirst({ where: { categoryId, slug, ...(exceptId ? { id: { not: exceptId } } : {}) } }))
            slug = `${base}-${n++}`;
        return slug;
    }
    cleanSlug(raw) {
        return (0, helpers_1.generateSlug)(String(raw || '').replace(/^\/?(catalog\/)?/, ''));
    }
    async createCategory(body) {
        const name = String(body?.name || '').trim();
        if (!name)
            throw new common_1.BadRequestException('Введите название раздела');
        const slug = await this.freeCategorySlug(this.cleanSlug(body.slug || name));
        const max = await this.prisma.category.aggregate({ _max: { order: true } });
        return this.prisma.category.create({ data: { name, slug, order: (max._max.order ?? 0) + 1 } });
    }
    async updateCategory(id, body) {
        const cur = await this.prisma.category.findUnique({ where: { id }, include: { subgroups: true } });
        if (!cur)
            throw new common_1.NotFoundException('Раздел не найден');
        const data = {};
        if (body.name !== undefined) {
            const name = String(body.name).trim();
            if (!name)
                throw new common_1.BadRequestException('Название не может быть пустым');
            data.name = name;
        }
        if (body.hidden !== undefined)
            data.hidden = !!body.hidden;
        if (body.allLabel !== undefined)
            data.allLabel = String(body.allLabel).trim() || null;
        if (body.slug !== undefined) {
            const slug = this.cleanSlug(body.slug);
            if (!slug)
                throw new common_1.BadRequestException('Адрес может содержать латиницу, цифры и дефис');
            if (slug !== cur.slug) {
                if (exports.SYSTEM_SLUGS.includes(cur.slug || ''))
                    throw new common_1.BadRequestException('Адрес этого раздела используется на сайте и не меняется (название можно менять свободно)');
                if (await this.prisma.category.findFirst({ where: { slug, id: { not: id } } }))
                    throw new common_1.BadRequestException('Такой адрес уже занят другим разделом');
                data.slug = slug;
            }
        }
        const out = await this.prisma.category.update({ where: { id }, data });
        if (data.slug && cur.slug) {
            await this.addRedirect((0, exports.categoryPath)(cur.slug), (0, exports.categoryPath)(data.slug));
            for (const s of cur.subgroups)
                await this.addRedirect((0, exports.subgroupPath)(cur.slug, s.slug), (0, exports.subgroupPath)(data.slug, s.slug));
        }
        return out;
    }
    async removeCategory(id) {
        const n = await this.prisma.product.count({ where: { categoryId: id } });
        if (n)
            throw new common_1.BadRequestException(`В разделе ${n} товар(ов): сначала перенесите их в другой раздел или скройте раздел`);
        await this.prisma.category.delete({ where: { id } });
        return { ok: true };
    }
    async orderCategories(ids) {
        await this.prisma.$transaction(ids.map((id, i) => this.prisma.category.update({ where: { id }, data: { order: i } })));
        return { ok: true };
    }
    async createSubgroup(categoryId, body) {
        const cat = await this.prisma.category.findUnique({ where: { id: categoryId } });
        if (!cat)
            throw new common_1.NotFoundException('Раздел не найден');
        const name = String(body?.name || '').trim();
        if (!name)
            throw new common_1.BadRequestException('Введите название подгруппы');
        const slug = await this.freeSubSlug(categoryId, this.cleanSlug(body.slug || name));
        const max = await this.prisma.subgroup.aggregate({ where: { categoryId }, _max: { order: true } });
        return this.prisma.subgroup.create({ data: { categoryId, name, slug, keywords: String(body.keywords || ''), order: (max._max.order ?? 0) + 1 } });
    }
    async updateSubgroup(id, body) {
        const cur = await this.prisma.subgroup.findUnique({ where: { id }, include: { category: true } });
        if (!cur)
            throw new common_1.NotFoundException('Подгруппа не найдена');
        const data = {};
        if (body.name !== undefined) {
            const name = String(body.name).trim();
            if (!name)
                throw new common_1.BadRequestException('Название не может быть пустым');
            data.name = name;
        }
        if (body.hidden !== undefined)
            data.hidden = !!body.hidden;
        if (body.keywords !== undefined)
            data.keywords = String(body.keywords);
        if (body.slug !== undefined) {
            const slug = this.cleanSlug(body.slug);
            if (!slug)
                throw new common_1.BadRequestException('Адрес может содержать латиницу, цифры и дефис');
            if (slug !== cur.slug) {
                if (await this.prisma.subgroup.findFirst({ where: { categoryId: cur.categoryId, slug, id: { not: id } } }))
                    throw new common_1.BadRequestException('Такой адрес уже занят в этом разделе');
                data.slug = slug;
            }
        }
        const out = await this.prisma.subgroup.update({ where: { id }, data });
        if (data.slug && cur.category.slug)
            await this.addRedirect((0, exports.subgroupPath)(cur.category.slug, cur.slug), (0, exports.subgroupPath)(cur.category.slug, data.slug));
        return out;
    }
    async removeSubgroup(id) {
        const cur = await this.prisma.subgroup.findUnique({ where: { id }, include: { category: true } });
        if (!cur)
            throw new common_1.NotFoundException('Подгруппа не найдена');
        const n = await this.prisma.product.count({ where: { subgroupId: id } });
        await this.prisma.subgroup.delete({ where: { id } });
        if (cur.category.slug)
            await this.addRedirect((0, exports.subgroupPath)(cur.category.slug, cur.slug), (0, exports.categoryPath)(cur.category.slug));
        return { ok: true, released: n };
    }
    async orderSubgroups(categoryId, ids) {
        await this.prisma.$transaction(ids.map((id, i) => this.prisma.subgroup.update({ where: { id, categoryId }, data: { order: i } })));
        return { ok: true };
    }
    pick(title, subs) {
        const t = String(title || '').toLowerCase();
        return subs.find(s => words(s.keywords).some(w => t.includes(w)))?.id ?? null;
    }
    async autofill(categoryId) {
        const subs = await this.prisma.subgroup.findMany({ where: { categoryId }, orderBy: [{ order: 'asc' }, { id: 'asc' }] });
        const items = await this.prisma.product.findMany({ where: { categoryId, subgroupId: null }, select: { id: true, title: true } });
        let assigned = 0;
        for (const p of items) {
            const sid = this.pick(p.title, subs);
            if (sid) {
                await this.prisma.product.update({ where: { id: p.id }, data: { subgroupId: sid } });
                assigned++;
            }
        }
        return { assigned, left: items.length - assigned };
    }
    async assignNew(productId) {
        const p = await this.prisma.product.findUnique({ where: { id: productId }, select: { id: true, title: true, categoryId: true, subgroupId: true } });
        if (!p || p.subgroupId)
            return;
        const subs = await this.prisma.subgroup.findMany({ where: { categoryId: p.categoryId }, orderBy: [{ order: 'asc' }, { id: 'asc' }] });
        const sid = this.pick(p.title, subs);
        if (sid)
            await this.prisma.product.update({ where: { id: p.id }, data: { subgroupId: sid } });
    }
    async validSubgroup(categoryId, subgroupId) {
        if (!subgroupId)
            return null;
        const s = await this.prisma.subgroup.findUnique({ where: { id: subgroupId } });
        return s && s.categoryId === categoryId ? s.id : null;
    }
};
exports.SectionsService = SectionsService;
exports.SectionsService = SectionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SectionsService);
//# sourceMappingURL=sections.service.js.map