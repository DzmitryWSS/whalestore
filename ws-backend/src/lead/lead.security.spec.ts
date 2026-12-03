import { BadRequestException } from '@nestjs/common';
import { LeadService } from './lead.service';
import { TbankService } from './tbank.service';
import { MarketingService } from 'src/marketing/marketing.service';

const VARIANT = { id: 'v1', productId: 1, price: 100000, simTypes: [] };

function setup(settings: Record<string, any> = {}) {
  const calls = { leadUpdate: [] as any[], answered: [] as string[], markTaken: 0 };
  const prisma: any = {
    productVariant: { findMany: jest.fn(async () => [VARIANT]) },
    promo: { findUnique: jest.fn(async () => null) },
    lead: {
      create: jest.fn(async ({ data }: any) => ({ id: 'L1', ...data })),
      findUnique: jest.fn(async () => ({ id: 'L1', number: 1, tgStatus: 'SENT', status: 'NEW', type: 'ORDER', rows: [], totalSum: 0 })),
      update: jest.fn(async (a: any) => { calls.leadUpdate.push(a); }),
    },
  };
  const tg: any = { send: jest.fn(async () => ({ message_id: 1 })), buildText: () => '', answer: jest.fn(async (_id: string, text: string) => { calls.answered.push(text); }), markTaken: jest.fn(async () => { calls.markTaken++; }) };
  const store: any = { notify: {}, ...settings };
  const svc = new LeadService(prisma, tg, { get: jest.fn(async (k: string) => store[k] ?? null), set: jest.fn() } as any, new MarketingService(prisma), new TbankService());
  return { svc, prisma, calls };
}

const order = (o: any = {}) => ({
  type: 'ORDER', name: 'Guest', phone: '+7 999 000 00 00', consent: true, rows: [{ k: 'Клиент', v: 'Guest' }], address: 'СПб, Тестовая 1',
  payload: { products: [{ count: 1, product: { id: 1 }, selectedVariant: { id: 'v1' }, selectedSimtype: null }], payment: { method: 'cash' } },
  totalSum: 100000, ...o,
}) as any;

describe('Telegram button callbacks come from the managers\' chat only', () => {
  const cb = (chat: any, data = 'lead:take:L1') => ({ id: 'cb1', data, from: { username: 'manager1' }, message: chat === undefined ? undefined : { message_id: 7, chat: { id: chat } } });
  const OLD = process.env.TELEGRAM_CHAT_ID;
  beforeEach(() => { process.env.TELEGRAM_CHAT_ID = '-100500'; });
  afterAll(() => { if (OLD === undefined) delete process.env.TELEGRAM_CHAT_ID; else process.env.TELEGRAM_CHAT_ID = OLD; });

  it('takes the lead when the button was pressed in the configured group', async () => {
    const { svc, calls } = setup();
    await svc.handleCallback(cb(-100500));
    expect(calls.leadUpdate).toHaveLength(1);
    expect(calls.leadUpdate[0].data).toMatchObject({ status: 'IN_WORK', takenBy: '@manager1' });
    expect(calls.markTaken).toBe(1);
  });
  it('also accepts the chat set in the admin («Заявки в Telegram»)', async () => {
    const { svc, calls } = setup({ notify: { same: false, chat: '-777' } });
    await svc.handleCallback(cb(-777));
    expect(calls.leadUpdate).toHaveLength(1);
  });
  it('ignores a callback that names another chat, or none — no change, no message edit', async () => {
    const { svc, calls } = setup();
    for (const chat of [-999, 12345, 'x', undefined]) await svc.handleCallback(cb(chat));
    expect(calls.leadUpdate).toHaveLength(0);
    expect(calls.markTaken).toBe(0);
    expect(calls.answered.every((t) => t === 'Нет доступа')).toBe(true);
  });
});
