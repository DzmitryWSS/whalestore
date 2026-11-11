import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { generateSlug } from 'src/config/helpers';
import { PrismaService } from 'src/prisma.service';

// адрес раздела на сайте (аксессуары живут на своей странице)
export const categoryPath = (slug: string) => (slug === 'aksessuary' ? '/accessories' : `/catalog/${slug}`);
// адрес вкладки — обычный путь (не ?query): так его индексируют поисковики
export const subgroupPath = (catSlug: string, subSlug: string) => `${categoryPath(catSlug)}/${subSlug}`;

// адреса разделов, на которые опирается код сайта (главная, аксессуары, подбор): менять нельзя, остальное — свободно
export const SYSTEM_SLUGS = ['smartfony', 'planshety', 'noutbuki', 'naushniki', 'smart-chasy', 'aksessuary', 'bu'];

const words = (keywords: string) => String(keywords || '').split(/[,;\n]/).map(w => w.trim().toLowerCase()).filter(Boolean);

@Injectable()
export class SectionsService {
  constructor(private prisma: PrismaService) { }

  // ----- чтение -----

  // для админки: все разделы и подгруппы + счётчики товаров
  async adminTree() {
    const [cats, byCat, bySub] = await Promise.all([
      this.prisma.category.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }], include: { subgroups: { orderBy: [{ order: 'asc' }, { id: 'asc' }] } } }),
      this.prisma.product.groupBy({ by: ['categoryId'], _count: { _all: true } }),
      this.prisma.product.groupBy({ by: ['subgroupId'], where: { subgroupId: { not: null } }, _count: { _all: true } }),
    ]);
    const catCount = new Map(byCat.map(r => [r.categoryId, r._count._all]));
    const subCount = new Map(bySub.map(r => [r.subgroupId as number, r._count._all]));
    return cats.map(c => {
      const total = catCount.get(c.id) || 0;
      const subgroups = c.subgroups.map(s => ({ ...s, count: subCount.get(s.id) || 0 }));
      const assigned = subgroups.reduce((a, s) => a + s.count, 0);
      return { ...c, locked: SYSTEM_SLUGS.includes(c.slug || ''), count: total, noSub: Math.max(total - assigned, 0), subgroups };
    });
  }

  // для сайта: все разделы в нужном порядке (с флагом hidden — сайт сам решает, что показать), подгруппы — только видимые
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

  // для карточки товара: все подгруппы (и скрытые тоже), чтобы выбранная не пропала из списка
  subgroupOptions() {
    return this.prisma.subgroup.findMany({ orderBy: [{ categoryId: 'asc' }, { order: 'asc' }, { id: 'asc' }], select: { id: true, categoryId: true, name: true, hidden: true } });
  }

  redirects() {
    return this.prisma.slugRedirect.findMany({ select: { from: true, to: true } });
  }

  // ----- переадресация 301 -----
  private async addRedirect(from: string, to: string) {
    if (!from || from === to) return;
    // цепочки не копим: всё, что вело на старый адрес, ведёт на новый
    await this.prisma.slugRedirect.updateMany({ where: { to: from }, data: { to } });
    await this.prisma.slugRedirect.deleteMany({ where: { from: to } }); // вернулись на старый адрес — петля не нужна
    await this.prisma.slugRedirect.upsert({ where: { from }, update: { to }, create: { from, to } });
  }

  private async freeCategorySlug(base: string, exceptId?: number) {
    let slug = base || 'razdel', n = 2;
    while (await this.prisma.category.findFirst({ where: { slug, ...(exceptId ? { id: { not: exceptId } } : {}) } })) slug = `${base}-${n++}`;
    return slug;
  }

  private async freeSubSlug(categoryId: number, base: string, exceptId?: number) {
    let slug = base || 'podgruppa', n = 2;
    while (await this.prisma.subgroup.findFirst({ where: { categoryId, slug, ...(exceptId ? { id: { not: exceptId } } : {}) } })) slug = `${base}-${n++}`;
    return slug;
  }

  private cleanSlug(raw: string) {
    return generateSlug(String(raw || '').replace(/^\/?(catalog\/)?/, ''));
  }

  // ----- разделы -----
  async createCategory(body: { name?: string; slug?: string }) {
    const name = String(body?.name || '').trim();
    if (!name) throw new BadRequestException('Введите название раздела');
    const slug = await this.freeCategorySlug(this.cleanSlug(body.slug || name));
    const max = await this.prisma.category.aggregate({ _max: { order: true } });
    return this.prisma.category.create({ data: { name, slug, order: (max._max.order ?? 0) + 1 } });
  }

  async updateCategory(id: number, body: { name?: string; slug?: string; hidden?: boolean; allLabel?: string }) {
    const cur = await this.prisma.category.findUnique({ where: { id }, include: { subgroups: true } });
    if (!cur) throw new NotFoundException('Раздел не найден');
    const data: any = {};
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) throw new BadRequestException('Название не может быть пустым');
      data.name = name;
    }
    if (body.hidden !== undefined) data.hidden = !!body.hidden;
    if (body.allLabel !== undefined) data.allLabel = String(body.allLabel).trim() || null;
    if (body.slug !== undefined) {
      const slug = this.cleanSlug(body.slug);
      if (!slug) throw new BadRequestException('Адрес может содержать латиницу, цифры и дефис');
      if (slug !== cur.slug) {
        if (SYSTEM_SLUGS.includes(cur.slug || '')) throw new BadRequestException('Адрес этого раздела используется на сайте и не меняется (название можно менять свободно)');
        if (await this.prisma.category.findFirst({ where: { slug, id: { not: id } } })) throw new BadRequestException('Такой адрес уже занят другим разделом');
        data.slug = slug;
      }
    }
    const out = await this.prisma.category.update({ where: { id }, data });
    if (data.slug && cur.slug) {
      await this.addRedirect(categoryPath(cur.slug), categoryPath(data.slug));
      for (const s of cur.subgroups) await this.addRedirect(subgroupPath(cur.slug, s.slug), subgroupPath(data.slug, s.slug));
    }
    return out;
  }

  async removeCategory(id: number) {
    const n = await this.prisma.product.count({ where: { categoryId: id } });
    if (n) throw new BadRequestException(`В разделе ${n} товар(ов): сначала перенесите их в другой раздел или скройте раздел`);
    await this.prisma.category.delete({ where: { id } });
    return { ok: true };
  }

  async orderCategories(ids: number[]) {
    await this.prisma.$transaction(ids.map((id, i) => this.prisma.category.update({ where: { id }, data: { order: i } })));
    return { ok: true };
  }

  // ----- подгруппы -----
  async createSubgroup(categoryId: number, body: { name?: string; slug?: string; keywords?: string }) {
    const cat = await this.prisma.category.findUnique({ where: { id: categoryId } });
    if (!cat) throw new NotFoundException('Раздел не найден');
    const name = String(body?.name || '').trim();
    if (!name) throw new BadRequestException('Введите название подгруппы');
    const slug = await this.freeSubSlug(categoryId, this.cleanSlug(body.slug || name));
    const max = await this.prisma.subgroup.aggregate({ where: { categoryId }, _max: { order: true } });
    return this.prisma.subgroup.create({ data: { categoryId, name, slug, keywords: String(body.keywords || ''), order: (max._max.order ?? 0) + 1 } });
  }

  async updateSubgroup(id: number, body: { name?: string; slug?: string; hidden?: boolean; keywords?: string }) {
    const cur = await this.prisma.subgroup.findUnique({ where: { id }, include: { category: true } });
    if (!cur) throw new NotFoundException('Подгруппа не найдена');
    const data: any = {};
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) throw new BadRequestException('Название не может быть пустым');
      data.name = name;
    }
    if (body.hidden !== undefined) data.hidden = !!body.hidden;
    if (body.keywords !== undefined) data.keywords = String(body.keywords);
    if (body.slug !== undefined) {
      const slug = this.cleanSlug(body.slug);
      if (!slug) throw new BadRequestException('Адрес может содержать латиницу, цифры и дефис');
      if (slug !== cur.slug) {
        if (await this.prisma.subgroup.findFirst({ where: { categoryId: cur.categoryId, slug, id: { not: id } } })) throw new BadRequestException('Такой адрес уже занят в этом разделе');
        data.slug = slug;
      }
    }
    const out = await this.prisma.subgroup.update({ where: { id }, data });
    if (data.slug && cur.category.slug) await this.addRedirect(subgroupPath(cur.category.slug, cur.slug), subgroupPath(cur.category.slug, data.slug));
    return out;
  }

  // товары не теряются: подгруппа у них обнуляется (onDelete: SetNull), раздел остаётся
  async removeSubgroup(id: number) {
    const cur = await this.prisma.subgroup.findUnique({ where: { id }, include: { category: true } });
    if (!cur) throw new NotFoundException('Подгруппа не найдена');
    const n = await this.prisma.product.count({ where: { subgroupId: id } });
    await this.prisma.subgroup.delete({ where: { id } });
    // адрес удалённой подгруппы ведёт на раздел целиком
    if (cur.category.slug) await this.addRedirect(subgroupPath(cur.category.slug, cur.slug), categoryPath(cur.category.slug));
    return { ok: true, released: n };
  }

  async orderSubgroups(categoryId: number, ids: number[]) {
    await this.prisma.$transaction(ids.map((id, i) => this.prisma.subgroup.update({ where: { id, categoryId }, data: { order: i } })));
    return { ok: true };
  }

  // ----- автоподбор -----
  private pick(title: string, subs: { id: number; keywords: string }[]) {
    const t = String(title || '').toLowerCase();
    return subs.find(s => words(s.keywords).some(w => t.includes(w)))?.id ?? null;
  }

  // «Разложить товары без подгруппы» по словам автоподбора
  async autofill(categoryId: number) {
    const subs = await this.prisma.subgroup.findMany({ where: { categoryId }, orderBy: [{ order: 'asc' }, { id: 'asc' }] });
    const items = await this.prisma.product.findMany({ where: { categoryId, subgroupId: null }, select: { id: true, title: true } });
    let assigned = 0;
    for (const p of items) {
      const sid = this.pick(p.title, subs);
      if (sid) { await this.prisma.product.update({ where: { id: p.id }, data: { subgroupId: sid } }); assigned++; }
    }
    return { assigned, left: items.length - assigned };
  }

  // новый товар сам попадает в подгруппу по словам автоподбора
  async assignNew(productId: number) {
    const p = await this.prisma.product.findUnique({ where: { id: productId }, select: { id: true, title: true, categoryId: true, subgroupId: true } });
    if (!p || p.subgroupId) return;
    const subs = await this.prisma.subgroup.findMany({ where: { categoryId: p.categoryId }, orderBy: [{ order: 'asc' }, { id: 'asc' }] });
    const sid = this.pick(p.title, subs);
    if (sid) await this.prisma.product.update({ where: { id: p.id }, data: { subgroupId: sid } });
  }

  // подгруппа выбрана вручную: должна принадлежать разделу товара
  async validSubgroup(categoryId: number, subgroupId: number | null | undefined) {
    if (!subgroupId) return null;
    const s = await this.prisma.subgroup.findUnique({ where: { id: subgroupId } });
    return s && s.categoryId === categoryId ? s.id : null;
  }
}
