// T-Bank acquiring: request signing, notification check, and the order -> payment -> notification path of LeadService.
import { LeadService } from './lead.service';
import { MarketingService } from 'src/marketing/marketing.service';
import { TbankService, tbankToken } from './tbank.service';

describe('tbankToken', () => {
  it('matches the example from the T-Bank documentation', () => {
    const t = tbankToken({ TerminalKey: 'MerchantTerminalKey', Amount: 19200, OrderId: '21090', Description: 'Подарочная карта на 1000 рублей' }, 'usaf8fw8fsw21g');
    expect(t).toBe('0024a00af7c350a3a67ca168ce06502aa72772456662e38696d48b56ee9c97d9');
  });

  it('skips nested objects and the Token itself; booleans are signed as "true"/"false"', () => {
    const base = { TerminalKey: 'T', Success: true, Amount: 100 };
    expect(tbankToken({ ...base, DATA: { Phone: '1' }, Token: 'x' }, 'p')).toBe(tbankToken(base, 'p'));
    expect(tbankToken(base, 'p')).not.toBe(tbankToken({ ...base, Success: false }, 'p'));
  });
});

const ENV = { TBANK_TERMINAL_KEY: 'TestDEMO', TBANK_PASSWORD: 'secret', SITE_URL: 'https://shop.test' };

// what LeadService sent to T-Bank, and what T-Bank answers
let sent: any;
let reply: any;

function setup() {
  Object.assign(process.env, ENV);
  const db: any = { lead: null, payments: [] as any[] };
  const match = (x: any, w: any) => Object.entries(w).every(([k, v]: any) => (v && typeof v === 'object' && 'not' in v ? x[k] !== v.not : x[k] === v));
  const prisma: any = {
    productVariant: { findMany: jest.fn(async () => [{ id: 'v1', productId: 1, price: 100000, simTypes: [] }]) },
    staticAccessory: { findMany: jest.fn(async () => []) },
    lead: {
      create: jest.fn(async ({ data }: any) => (db.lead = { id: 'L1', number: 234, type: 'ORDER', status: 'NEW', tgMessageId: 7, ...data })),
      findUnique: jest.fn(async ({ where }: any) => (db.lead && (where.id === db.lead.id || where.number === db.lead.number) ? db.lead : null)),
      update: jest.fn(async ({ data }: any) => (db.lead = { ...db.lead, ...data })),
    },
    payment: {
      create: jest.fn(async ({ data }: any) => { const x = { id: `P${db.payments.length + 1}`, events: [], paymentId: null, ...data }; db.payments.push(x); return x; }),
      findUnique: jest.fn(async ({ where }: any) => db.payments.find((x: any) => x.paymentId === where.paymentId) || null),
      update: jest.fn(async ({ where, data }: any) => Object.assign(db.payments.find((x: any) => x.id === where.id), data)),
      updateMany: jest.fn(async ({ where, data }: any) => {
        const hit = db.payments.filter((x: any) => match(x, where));
        hit.forEach((x: any) => Object.assign(x, data));
        return { count: hit.length };
      }),
    },
  };
  const tg: any = { send: jest.fn(async () => ({ message_id: 7 })), edit: jest.fn(), buildText: () => '' };
  const settings: any = { get: jest.fn(async () => ({})), set: jest.fn() };
  const tbank = new TbankService();
  tbank.post = jest.fn(async (_url: string, body: any) => { sent = body; return reply; }) as any;
  const svc = new LeadService(prisma, tg, settings, new MarketingService(prisma), tbank);
  return { svc, db, tg, tbank };
}

const order = (payment: any) => ({
  type: 'ORDER', name: 'Test', phone: '+79990000000', consent: true,
  rows: [{ k: 'Клиент', v: 'Test' }, { k: 'Оплата', v: 'Картой' }, { k: 'Итого', v: '115 000 ₽' }],
  payload: { products: [{ count: 1, product: { id: 1 }, selectedVariant: { id: 'v1' } }], payment },
  totalSum: 115000,
}) as any;

const signed = (n: any) => ({ ...n, Token: tbankToken(n, ENV.TBANK_PASSWORD) });

describe('LeadService — online payment through T-Bank', () => {
  beforeEach(() => { sent = null; reply = { status: 200, data: { Success: true, PaymentId: '555', PaymentURL: 'https://pay.test/555' } }; });

  it('creates the payment for the checked total and returns its URL', async () => {
    const { svc, db } = setup();
    const r: any = await svc.create(order({ method: 'card', online: true }), 'ip1');
    expect(r.payUrl).toBe('https://pay.test/555');
    expect(sent).toMatchObject({ TerminalKey: 'TestDEMO', Amount: 11500000, OrderId: 'WS-1234', SuccessURL: 'https://shop.test/thank-you?type=order&pay=success&order=WS-1234' });
    expect(sent.Token).toBe(tbankToken(sent, 'secret'));
    expect(db.payments).toEqual([expect.objectContaining({ leadId: 'L1', provider: 'tbank', method: 'card', orderId: 'WS-1234', paymentId: '555', amount: 11500000, status: 'NEW' })]);
    expect(db.lead.rows.map((x: any) => x.k)).toEqual(['Клиент', 'Оплата', 'Онлайн-оплата', 'Итого']);
  });

  it('no payment for cash, Halva, or when the buyer chose to pay on receipt', async () => {
    for (const p of [{ method: 'cash', online: true }, { method: 'halva', online: true }, { method: 'card' }]) {
      const { svc, db } = setup();
      const total = p.method === 'cash' ? 100000 : 115000;
      const r: any = await svc.create({ ...order(p), totalSum: total }, `ip-${p.method}-${p.online}`);
      expect(r.payUrl).toBeUndefined();
      expect(db.payments).toHaveLength(0);
    }
    expect(sent).toBeNull();
  });

  it('a T-Bank error keeps the order and tells the managers', async () => {
    reply = { status: 200, data: { Success: false, ErrorCode: '204', Message: 'Неверный токен' } };
    const { svc, db } = setup();
    const r: any = await svc.create(order({ method: 'dolyami', online: true }), 'ip2');
    expect(r).toMatchObject({ ok: true });
    expect(r.payUrl).toBeUndefined();
    expect(db.lead.rows.find((x: any) => x.k === 'Онлайн-оплата').v).toContain('Платёж не создан');
    expect(db.payments).toEqual([expect.objectContaining({ method: 'dolyami', status: 'ERROR', paymentId: null, error: expect.stringContaining('Неверный токен') })]);
  });

  it('a signed CONFIRMED notification marks the order paid once and pings the managers', async () => {
    const { svc, db, tg } = setup();
    await svc.create(order({ method: 'card', online: true }), 'ip3');
    tg.send.mockClear();
    const n = signed({ TerminalKey: 'TestDEMO', OrderId: 'WS-1234', Success: true, Status: 'CONFIRMED', PaymentId: 555, ErrorCode: '0', Amount: 11500000 });
    await expect(svc.tbankNotify(n)).resolves.toBe(true);
    await expect(svc.tbankNotify(n)).resolves.toBe(true); // repeated: nothing new
    expect(db.payments[0]).toMatchObject({ status: 'CONFIRMED', paidAmount: 11500000 });
    expect(db.payments[0].events).toHaveLength(2); // both notifications are logged
    expect(db.lead.rows.find((x: any) => x.k === 'Онлайн-оплата').v).toContain('Оплачено');
    expect(tg.send).toHaveBeenCalledTimes(1);
    expect(tg.edit).toHaveBeenCalled();
  });

  it('refuses a forged notification', async () => {
    const { svc, db } = setup();
    await svc.create(order({ method: 'card', online: true }), 'ip4');
    const n = { TerminalKey: 'TestDEMO', OrderId: 'WS-1234', Status: 'CONFIRMED', PaymentId: 555, Amount: 100, Token: 'bad' };
    await expect(svc.tbankNotify(n)).resolves.toBe(false);
    await expect(svc.tbankNotify(signed({ ...n, TerminalKey: 'Other' }))).resolves.toBe(false);
    expect(db.payments[0].status).toBe('NEW');
    expect(db.payments[0].events).toHaveLength(0);
  });

  it('a notification whose OrderId does not match the payment changes nothing', async () => {
    const { svc, db } = setup();
    await svc.create(order({ method: 'card', online: true }), 'ip5');
    await expect(svc.tbankNotify(signed({ TerminalKey: 'TestDEMO', OrderId: 'WS-9999', Status: 'CONFIRMED', PaymentId: 555, Amount: 11500000 }))).resolves.toBe(true);
    expect(db.payments[0].status).toBe('NEW');
  });

  it('a short payment is flagged for the managers', async () => {
    const { svc, db } = setup();
    await svc.create(order({ method: 'card', online: true }), 'ip6');
    await svc.tbankNotify(signed({ TerminalKey: 'TestDEMO', OrderId: 'WS-1234', Status: 'CONFIRMED', PaymentId: 555, Amount: 100 }));
    expect(db.lead.rows.find((x: any) => x.k === 'Онлайн-оплата').v).toContain('ожидалось 115');
  });
});
