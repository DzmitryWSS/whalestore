import { md } from './telegram-markdown';
import { OrderService } from 'src/bot/bot.service';
import { OrderService2 } from 'src/bot/bot2.service';
import { clientIp, resetClientIpWarning } from './client-ip';
import { Logger } from '@nestjs/common';

const HOSTILE = 'ivan_petrov *bold* [click](http://evil.example) `code`\nТелефон: +7 000 FAKE';

describe('md()', () => {
  it('escapes the characters that format or break legacy Markdown, flattens lines, caps the length', () => {
    expect(md('a_b*c`d[e\\f')).toBe('a\\_b\\*c\\`d\\[e\\\\f');
    expect(md(HOSTILE)).not.toMatch(/[\n\r]/);
    expect(md(HOSTILE)).toContain('ivan\\_petrov \\*bold\\* \\[click](http://evil.example) \\`code\\`');
    expect(md('x'.repeat(1000), 50)).toHaveLength(50);
    expect(md(null)).toBe('');
    expect(md(undefined)).toBe('');
    expect(md(12345)).toBe('12345');
    expect(md('line1\u0000\u0007line2')).toBe('line1 line2');
  });
});

// every legacy Telegram message built from visitor input goes through md(): check what is really handed to the bot
describe('Telegram messages built from visitor input', () => {
  const sent: string[] = [];
  const bot = { sendMessage: jest.fn(async (_chat: any, text: string) => { sent.push(text); return { message_id: 1 }; }) };
  const withBot = <T extends object>(svc: T) => { (svc as any).telegramBot = bot; (svc as any).chatId = '-1'; return svc; };
  beforeEach(() => { sent.length = 0; bot.sendMessage.mockClear(); });
  const quiet = () => jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);

  const assertSafe = (text: string) => {
    expect(text).toContain('ivan\\_petrov');
    expect(text).toContain('\\*bold\\*');
    expect(text).toContain('\\[click]');
    expect(text).toContain('\\`code\\`');
    expect(text).not.toContain('\nТелефон: +7 000 FAKE'); // the visitor's line break did not start a new "field"
  };

  it('legacy order (send-order4), help, trade-in and repair requests', async () => {
    const spy = quiet();
    const svc: any = withBot(new OrderService());
    await svc.sendOrderConfirmation4(
      [{ count: 1, product: { title: HOSTILE }, selectedVariant: { price: 100 }, variantInfo: { memory: HOSTILE, color: HOSTILE, simType: HOSTILE } } as any],
      '1000' as any, HOSTILE, HOSTILE, HOSTILE, HOSTILE,
    );
    await svc.sendTelegram({ name: HOSTILE, phone: HOSTILE, consent: true });
    await svc.sendTradeInRequest({ name: HOSTILE, phone: HOSTILE, tgUsername: HOSTILE, oldDevice: HOSTILE, productTitle: HOSTILE });
    await svc.sendRepairRequestToTelegram({ name: HOSTILE, phone: HOSTILE, model: HOSTILE, problem: HOSTILE, previouslyServiced: 'no', agreeToPrivacy: true });
    expect(sent).toHaveLength(4);
    sent.forEach(assertSafe);
    spy.mockRestore();
  });

  it('help and course-picker forms (second bot)', async () => {
    const spy = quiet();
    const svc: any = withBot(new OrderService2());
    await svc.sendTelegram({ name: HOSTILE, phone: HOSTILE, consent: true });
    await svc.sendCoursePicker({ name: HOSTILE, phone: HOSTILE, consent: true });
    expect(sent).toHaveLength(2);
    sent.forEach(assertSafe);
    spy.mockRestore();
  });
});

describe('client address configuration warning', () => {
  it('says once, without failing, when a proxy is expected but X-Forwarded-For is missing on a local connection', () => {
    resetClientIpWarning();
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const local = { headers: {}, socket: { remoteAddress: '127.0.0.1' } };
    expect(clientIp(local, 1)).toBe('127.0.0.1');
    expect(clientIp(local, 1)).toBe('127.0.0.1');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain('X-Forwarded-For');
    resetClientIpWarning(); warn.mockClear();
    clientIp({ headers: {}, socket: { remoteAddress: '203.0.113.5' } }, 1);   // direct public visitor: nothing to say
    clientIp(local, 0);                                                          // no proxy configured: nothing to say
    clientIp({ headers: { 'x-forwarded-for': '203.0.113.5' }, socket: { remoteAddress: '127.0.0.1' } }, 1); // correctly proxied
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
