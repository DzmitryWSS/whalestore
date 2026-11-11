// Goes through the real LeadService.create() and the real MarketingService; only the database and Telegram are replaced.
import { BadRequestException } from '@nestjs/common';
import { LeadService } from './lead.service';
import { MarketingService } from 'src/marketing/marketing.service';

const VARIANTS = [
  // iPhone: price lives on the SIM rows
  { id: 'v-iphone', productId: 1, price: 0, simTypes: [{ id: 'sim-esim', price: 102390 }, { id: 'sim-both', price: 0 }] },
  { id: 'v-case', productId: 2, price: 1990, simTypes: [] },
];

function setup() {
  const state: any = { leads: [], promoUsed: 0 };
  const prisma: any = {
    productVariant: { findMany: jest.fn(async ({ where }: any) => VARIANTS.filter(v => where.id.in.includes(v.id))) },
    promo: {
      findUnique: jest.fn(async ({ where }: any) => where.code === 'SALE10' ? { code: 'SALE10', on: true, until: null, limit: 0, used: 0, minSum: 0, type: 'PCT', value: 10 } : null),
      update: jest.fn(async () => { state.promoUsed++; }),
    },
    lead: {
      create: jest.fn(async ({ data }: any) => { state.leads.push(data); return { id: 'L1', ...data }; }),
      findUnique: jest.fn(async () => ({ id: 'L1', number: 1, tgStatus: 'SENT', type: 'ORDER', rows: [], totalSum: 0 })),
      update: jest.fn(),
    },
  };
  const tg: any = { send: jest.fn(async () => ({ message_id: 1 })), buildText: () => '' };
  const settings: any = { get: jest.fn(async () => ({})), set: jest.fn() };
  const svc = new LeadService(prisma, tg, settings, new MarketingService(prisma));
  return { svc, prisma, state };
}

const order = (o: any = {}) => ({
  type: 'ORDER', name: 'Test', phone: '+79990000000', consent: true, rows: [{ k: 'Клиент', v: 'Test' }],
  payload: { products: [{ count: 1, product: { id: 1 }, selectedVariant: { id: 'v-iphone' }, selectedSimtype: { id: 'sim-esim', price: 102390 } }], payment: { method: 'cash' } },
  totalSum: 102390,
  ...o,
}) as any;

describe('LeadService.create — order total check', () => {
  it('accepts an honest cash order', async () => {
    const { svc, state } = setup();
    await expect(svc.create(order(), '1.1.1.1')).resolves.toMatchObject({ ok: true });
    expect(state.leads[0].totalSum).toBe(102390);
    expect(state.leads[0].payload.verifiedGoods).toBe(102390);
  });

  it.each([['qr', 114680], ['card', 117750], ['halva', 117750], ['split', 117750], ['plait', 117750]])('%s: pays the marked-up price', async (method, total) => {
    const { svc } = setup();
    const payload = { ...order().payload, payment: { method } };
    await expect(svc.create(order({ payload, totalSum: total }), 'ip')).resolves.toMatchObject({ ok: true });
  });

  it('rejects the cash price when the card is chosen, and does not touch promo or the lead table', async () => {
    const { svc, state, prisma } = setup();
    const payload = { ...order().payload, payment: { method: 'card' } };
    await expect(svc.create(order({ payload, totalSum: 102390, promoCode: 'SALE10' }), 'ip')).rejects.toBeInstanceOf(BadRequestException);
    expect(state.leads).toHaveLength(0);
    expect(state.promoUsed).toBe(0);
    expect(prisma.lead.create).not.toHaveBeenCalled();
  });

  it('rejects a forged unit price, a forged variant id and a forged product id', async () => {
    const { svc } = setup();
    const p = order().payload.products[0];
    const bad = [
      { ...p, selectedSimtype: { id: 'sim-esim', price: 1 }, selectedVariant: { id: 'v-iphone', price: 1 } }, // DB price wins -> total 1 is too low
      { ...p, selectedVariant: { id: 'acc-fake-v', price: 1 } },
      { ...p, product: { id: 2 } }, // iPhone variant sent as another product
      { ...p, selectedSimtype: { id: 'sim-both', price: 99999 } }, // unpriced SIM
    ];
    for (const b of bad) {
      await expect(svc.create(order({ payload: { products: [b] }, totalSum: 1 }), 'ip')).rejects.toBeInstanceOf(BadRequestException);
    }
  });

  it('prices a static accessory from the server table', async () => {
    const { svc } = setup();
    const acc = { count: 2, product: { id: 'acc-glass-iphone-17' }, selectedVariant: { id: 'acc-glass-iphone-17-v', price: 1 } };
    await expect(svc.create(order({ payload: { products: [acc] }, totalSum: 2 }), 'ip')).rejects.toBeInstanceOf(BadRequestException);
    await expect(svc.create(order({ payload: { products: [acc] }, totalSum: 1980 }), 'ip')).resolves.toMatchObject({ ok: true });
  });

  it('promo: the discount is computed on the server and cannot be exceeded', async () => {
    const { svc, state } = setup();
    const payload = { ...order().payload, payment: { method: 'card' } };
    // 117 750 - 10 % = 105 975 is what the site shows
    await expect(svc.create(order({ payload, totalSum: 105975, promoCode: 'SALE10' }), 'ip')).resolves.toMatchObject({ ok: true });
    expect(state.promoUsed).toBe(1);
    // asking for more than the promo gives
    await expect(svc.create(order({ payload, totalSum: 90000, promoCode: 'SALE10' }), 'ip')).rejects.toBeInstanceOf(BadRequestException);
    // a code that does not exist gives nothing
    await expect(svc.create(order({ payload, totalSum: 105975, promoCode: 'NOPE' }), 'ip')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('services and delivery only add: an order with services is accepted', async () => {
    const { svc } = setup();
    await expect(svc.create(order({ totalSum: 102390 + 3000 }), 'ip')).resolves.toMatchObject({ ok: true });
  });

  it('other lead types are not touched by the check', async () => {
    const { svc } = setup();
    await expect(svc.create({ type: 'QUICK', phone: '+79990000000', consent: true, rows: [{ k: 'a', v: 'b' }], totalSum: 1 } as any, 'ip')).resolves.toMatchObject({ ok: true });
  });
});

describe('LeadService.chat — what the managers get about a visitor (there is no personal account)', () => {
  const chatSetup = () => {
    const { svc, prisma } = setup();
    const replies: string[] = [];
    (svc as any).tg.reply = jest.fn(async (text: string) => { replies.push(text); });
    const rows: any = { value: null };
    prisma.lead.findUnique = jest.fn(async () => rows.value);
    prisma.lead.create = jest.fn(async ({ data }: any) => { rows.value = { id: 'L1', tgMessageId: 5, ...data }; return rows.value; });
    prisma.lead.update = jest.fn(async ({ data }: any) => { rows.value = { ...rows.value, ...data }; return rows.value; });
    return { svc, prisma, replies };
  };
  const msg = (o: any = {}) => ({ session: 's1', role: 'user', text: 'Хочу iPhone', page: '/product/apple-iphone-18-pro', ...o }) as any;

  it('the first message creates a CHAT lead with the page, where the visitor came from, the device and the cart', async () => {
    const { svc, prisma } = chatSetup();
    await svc.chat(msg({ pageTitle: 'Apple iPhone 18 Pro', referrer: 'yandex.ru', device: 'телефон', cart: [{ title: 'iPhone 18 Pro', label: '256 ГБ · Black', price: 113590, count: 1 }] }), 'ip');
    const data = prisma.lead.create.mock.calls[0][0].data;
    expect(data.type).toBe('CHAT');
    const text = JSON.stringify(data.rows);
    for (const part of ['/product/apple-iphone-18-pro', 'Apple iPhone 18 Pro', 'yandex.ru', 'телефон', 'iPhone 18 Pro · 256 ГБ · Black', '113']) expect(text).toContain(part);
    expect(data.customerId).toBeUndefined();
  });

  it('a contact is accepted only with the consent to process personal data', async () => {
    const { svc } = chatSetup();
    await expect(svc.chat(msg({ contact: '+7 999 000 00 00' }), 'ip')).rejects.toBeInstanceOf(BadRequestException);
    await expect(svc.chat(msg({ contact: '+7 999 000 00 00', consent: false }), 'ip')).rejects.toBeInstanceOf(BadRequestException);
    await expect(svc.chat(msg({ contact: '+7 999 000 00 00', consent: true }), 'ip')).resolves.toEqual({ ok: true });
  });

  it('when the visitor leaves a contact the thread gets the name, the contact, the page and the cart', async () => {
    const { svc, prisma, replies } = chatSetup();
    await svc.chat(msg(), 'ip');
    await svc.chat(msg({ contact: '@ivan', name: 'Иван', consent: true, text: 'Оставил контакт', cart: [{ title: 'AirTag', price: 3490, count: 2 }] }), 'ip');
    const out = replies.join('\n');
    for (const part of ['Иван', '@ivan', '/product/apple-iphone-18-pro', 'AirTag', '× 2']) expect(out).toContain(part);
    const saved = prisma.lead.update.mock.calls.at(-1)[0].data;
    expect(saved.name).toBe('Иван');
    expect(saved.consent).toBe(true);
    expect(JSON.stringify(saved.rows)).toContain('@ivan');
    expect(saved.phone).toBeUndefined(); // a Telegram nick is not a phone number
  });
});
