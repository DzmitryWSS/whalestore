import { BadRequestException } from '@nestjs/common';
import { SectionsService } from './sections.service';

// минимальная замена Prisma: товары и подгруппы в памяти
const fake = (products: any[], subs: any[], cat: any = { id: 1, slug: 'aksessuary', name: 'Аксессуары' }) => {
  const redirects: any[] = [];
  const prisma: any = {
    subgroup: { findMany: async () => subs },
    product: {
      findMany: async ({ where }: any) => products.filter(p => p.categoryId === where.categoryId && p.subgroupId == null),
      findUnique: async ({ where }: any) => products.find(p => p.id === where.id) || null,
      update: async ({ where, data }: any) => { Object.assign(products.find(p => p.id === where.id), data); },
      count: async ({ where }: any) => products.filter(p => p.categoryId === where.categoryId).length,
    },
    category: { findUnique: async () => ({ ...cat, subgroups: [] }), findFirst: async () => null, update: async ({ data }: any) => ({ ...cat, ...data }) },
    slugRedirect: {
      updateMany: async ({ where, data }: any) => redirects.filter(r => r.to === where.to).forEach(r => Object.assign(r, data)),
      deleteMany: async ({ where }: any) => { for (let i = redirects.length - 1; i >= 0; i--) if (redirects[i].from === where.from) redirects.splice(i, 1); },
      upsert: async ({ where, create }: any) => { const r = redirects.find(x => x.from === where.from); if (r) Object.assign(r, create); else redirects.push({ ...create }); },
    },
  };
  return { svc: new SectionsService(prisma), redirects };
};

const SUBS = [
  { id: 10, categoryId: 1, slug: 'chekhly', keywords: 'чехол, case' },
  { id: 11, categoryId: 1, slug: 'stekla', keywords: 'стекл, glass' },
];

describe('SectionsService', () => {
  it('«Разложить товары без подгруппы»: по словам автоподбора, остальное остаётся без подгруппы', async () => {
    const products = [
      { id: 1, categoryId: 1, subgroupId: null, title: 'Чехол Clear Case iPhone 17' },
      { id: 2, categoryId: 1, subgroupId: null, title: 'Защитное СТЕКЛО iPhone 17' },
      { id: 3, categoryId: 1, subgroupId: null, title: 'Что-то странное' },
      { id: 4, categoryId: 1, subgroupId: 11, title: 'Чехол, уже в другой подгруппе' },
    ];
    const { svc } = fake(products, SUBS);
    expect(await svc.autofill(1)).toEqual({ assigned: 2, left: 1 });
    expect(products.map(p => p.subgroupId)).toEqual([10, 11, null, 11]);
  });

  it('новый товар сам попадает в подгруппу', async () => {
    const products = [{ id: 1, categoryId: 1, subgroupId: null, title: 'Кабель и чехол' }];
    const { svc } = fake(products, SUBS);
    await svc.assignNew(1);
    expect(products[0].subgroupId).toBe(10);
  });

  it('смена адреса раздела оставляет 301 со старого адреса, цепочки не копятся', async () => {
    const { svc, redirects } = fake([], [], { id: 2, slug: 'igry', name: 'Игры', subgroups: [] });
    await svc.updateCategory(2, { slug: 'konsoli' });
    expect(redirects).toEqual([{ from: '/catalog/igry', to: '/catalog/konsoli' }]);
    await svc.updateCategory(2, { slug: 'pristavki' });
    expect(redirects).toContainEqual({ from: '/catalog/igry', to: '/catalog/pristavki' });
  });

  it('раздел с товарами не удаляется, адрес служебного раздела не меняется', async () => {
    const { svc } = fake([{ id: 1, categoryId: 1, subgroupId: null, title: 'x' }], SUBS);
    await expect(svc.removeCategory(1)).rejects.toBeInstanceOf(BadRequestException);
    await expect(svc.updateCategory(1, { slug: 'new-slug' })).rejects.toBeInstanceOf(BadRequestException);
  });
});
