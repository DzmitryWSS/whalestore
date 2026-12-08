import '../auth/test-env';
import * as request from 'supertest';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { AuthController } from 'src/auth/auth.controller';
import { AuthService } from 'src/auth/auth.service';
import { CampaignController, PromoController } from 'src/marketing/marketing.controller';
import { MarketingService } from 'src/marketing/marketing.service';
import { UsersController } from 'src/users/users.controller';
import { UsersService } from 'src/users/users.service';
import { LeadController } from 'src/lead/lead.controller';
import { ProductController } from 'src/product/product.controller';
import { ProductService } from 'src/product/product.service';
import { OrderService } from 'src/bot/bot.service';
import { LeadService } from 'src/lead/lead.service';
import { AdminGuard } from 'src/auth/admin.guard';
import { StaffGuard } from 'src/staff/staff.guard';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { allowedOrigins, corsOrigin } from './cors';
import { clientIp } from './client-ip';
import { rateHit, resetRateLimits } from './rate-limit';
import { safeEqual } from './safe-equal';

const NOT_MOCKED = ['then', 'onModuleInit', 'onModuleDestroy', 'onApplicationBootstrap', 'onApplicationShutdown', 'beforeApplicationShutdown'];
const mock = () => { const m: Record<string, jest.Mock> = {}; return new Proxy(m, { get: (t, k: string | symbol) => (typeof k === 'symbol' || NOT_MOCKED.includes(k) ? undefined : (t[k] ??= jest.fn(async () => ({ ok: true })))) }); };

describe('client address', () => {
  const req = (xff?: string, socket = '10.0.0.1') => ({ headers: xff ? { 'x-forwarded-for': xff } : {}, socket: { remoteAddress: socket } });
  it('trusts only the entry the proxy added (the last one, one proxy by default)', () => {
    expect(clientIp(req('203.0.113.9'))).toBe('203.0.113.9');
    expect(clientIp(req('6.6.6.6, 203.0.113.9'))).toBe('203.0.113.9'); // the visitor invented 6.6.6.6
    expect(clientIp(req('6.6.6.6, 5.5.5.5, 203.0.113.9'))).toBe('203.0.113.9');
    expect(clientIp(req('1.1.1.1, 10.0.0.2, 203.0.113.9'), 2)).toBe('10.0.0.2');
  });
  it('no header: the socket address; hops=0: the header is ignored', () => {
    expect(clientIp(req(undefined, '198.51.100.4'))).toBe('198.51.100.4');
    expect(clientIp(req('6.6.6.6', '198.51.100.4'), 0)).toBe('198.51.100.4');
  });
  it('TRUST_PROXY_HOPS is read from the environment, bad values fall back to 1', async () => {
    const { trustedProxyHops } = await import('./client-ip');
    expect(trustedProxyHops({ TRUST_PROXY_HOPS: '2' } as any)).toBe(2);
    expect(trustedProxyHops({ TRUST_PROXY_HOPS: '0' } as any)).toBe(0);
    expect(trustedProxyHops({ TRUST_PROXY_HOPS: 'x' } as any)).toBe(1);
    expect(trustedProxyHops({} as any)).toBe(1);
  });
});

describe('CORS allowlist', () => {
  const prod = allowedOrigins({ NODE_ENV: 'production' } as any);
  const ask = (o: string | undefined, set = prod) => new Promise<boolean>((res) => corsOrigin(set)(o, (_e, ok) => res(!!ok)));
  it('allows the shop, refuses everything else, lets origin-less requests through', async () => {
    for (const o of ['https://whalestore.ru', 'https://www.whalestore.ru', 'https://v2.whalestore.ru', 'https://V2.whalestore.ru/']) expect(await ask(o)).toBe(true);
    for (const o of ['https://evil.example', 'https://whalestore.ru.evil.example', 'http://whalestore.ru', 'https://evilwhalestore.ru', 'null', 'http://localhost:3000']) expect(await ask(o)).toBe(false);
    expect(await ask(undefined)).toBe(true);
  });
  it('CORS_ORIGINS adds origins; localhost only outside production', async () => {
    const more = allowedOrigins({ NODE_ENV: 'production', CORS_ORIGINS: 'https://staging.whalestore.ru, https://x.example/' } as any);
    expect(await ask('https://staging.whalestore.ru', more)).toBe(true);
    expect(await ask('https://x.example', more)).toBe(true);
    expect(await ask('http://localhost:3000', allowedOrigins({ NODE_ENV: 'development' } as any))).toBe(true);
  });
});

describe('safeEqual', () => {
  it('compares secrets, refuses non-strings', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
    expect(safeEqual(undefined, 'abc')).toBe(false);
    expect(safeEqual('', '')).toBe(true);
  });
});

describe('rate limits on the HTTP routes', () => {
  let app: INestApplication;
  const svc = { users: mock(), marketing: mock(), auth: mock(), lead: mock(), product: mock() };
  const post = (path: string, ip: string, body: any = {}, spoofFirst?: string) =>
    request(app.getHttpServer()).post(path).set('x-forwarded-for', spoofFirst ? `${spoofFirst}, ${ip}` : ip).send(body);

  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      imports: [JwtModule.register({})],
      controllers: [AuthController, PromoController, CampaignController, UsersController, LeadController, ProductController],
      providers: [
        { provide: AuthService, useValue: svc.auth }, { provide: UsersService, useValue: svc.users },
        { provide: MarketingService, useValue: svc.marketing }, { provide: LeadService, useValue: svc.lead }, { provide: ProductService, useValue: svc.product }, { provide: OrderService, useValue: mock() },
      ],
    })
      .overrideGuard(AdminGuard).useValue({ canActivate: () => true })
      .overrideGuard(StaffGuard).useValue({ canActivate: () => true })
      .overrideInterceptor(AuditInterceptor).useValue({ intercept: (_c: any, next: any) => next.handle() })
      .compile();
    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    app.enableCors({ origin: corsOrigin(allowedOrigins({ NODE_ENV: 'production' } as any)), methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', credentials: true });
    app.setGlobalPrefix('api');
    await app.init();
  }, 30000);
  afterAll(() => app?.close());
  beforeEach(() => { resetRateLimits(); Object.values(svc).forEach((s: any) => Object.values(s).forEach((f: any) => f.mockClear())); });

  it('admin login: 20 tries per address, then 429 with Retry-After; the service is not reached', async () => {
    for (let i = 0; i < 20; i++) expect((await post('/api/auth/login-admin', '203.0.113.5', { username: `u${i}`, password: 'x' })).status).toBe(201);
    const res = await post('/api/auth/login-admin', '203.0.113.5', { username: 'u99', password: 'x' });
    expect(res.status).toBe(429);
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
    expect(svc.auth.loginAdmin).toHaveBeenCalledTimes(20);
  });

  it('a made-up X-Forwarded-For does not buy more tries, a different real address does', async () => {
    for (let i = 0; i < 20; i++) await post('/api/auth/login-admin', '203.0.113.5', { username: `u${i}`, password: 'x' }, `9.9.9.${i}`); // the visitor "rotates" invented addresses
    expect((await post('/api/auth/login-admin', '203.0.113.5', { username: 'u50', password: 'x' }, '9.9.9.200')).status).toBe(429);
    expect((await post('/api/auth/login-admin', '203.0.113.77', { username: 'u50', password: 'x' })).status).toBe(201);
  });

  it('admin login: guessing one account from many addresses is stopped by the per-login counter', async () => {
    for (let i = 0; i < 30; i++) expect((await post('/api/auth/login-admin', `198.51.100.${i}`, { username: 'Boss', password: `p${i}` })).status).toBe(201);
    expect((await post('/api/auth/login-admin', '198.51.100.200', { username: ' boss ', password: 'p' })).status).toBe(429); // same login, new address, different spelling
    expect((await post('/api/auth/login-admin', '198.51.100.201', { username: 'someone-else', password: 'p' })).status).toBe(201); // other accounts are not affected
  });

  it('promo code checks are limited (code guessing)', async () => {
    for (let i = 0; i < 30; i++) expect((await post('/api/promo/check', '192.0.2.9', { code: `C${i}`, sum: 100 })).status).toBe(200);
    expect((await post('/api/promo/check', '192.0.2.9', { code: 'C99', sum: 100 })).status).toBe(429);
  });

  it('registration and user login are limited', async () => {
    for (let i = 0; i < 10; i++) expect((await post('/api/users', '192.0.2.20', { email: `a${i}@x.ru`, password: 'p' })).status).toBe(201);
    expect((await post('/api/users', '192.0.2.20', { email: 'a99@x.ru', password: 'p' })).status).toBe(429);
    for (let i = 0; i < 10; i++) expect((await post('/api/users/login', `192.0.2.${30 + i}`, { email: 'victim@x.ru', password: `p${i}` })).status).toBe(201);
    expect((await post('/api/users/login', '192.0.2.99', { email: 'VICTIM@x.ru', password: 'p' })).status).toBe(429);
  });

  describe('consent to personal data processing is required by the server', () => {
    const lead = (o: any = {}) => post('/api/lead', '203.0.113.50', { type: 'QUICK', phone: '+79990000000', rows: [{ k: 'a', v: 'b' }], ...o });
    it('POST /lead: no consent, false, or a look-alike value is refused before anything is saved', async () => {
      for (const consent of [undefined, false, 'true', 1, null]) {
        const res = await lead(consent === undefined ? {} : { consent });
        expect(res.status).toBe(400);
      }
      expect(svc.lead.create).not.toHaveBeenCalled();
    });
    it('POST /lead: consent === true goes through, every lead type a site form sends', async () => {
      const types = ['ORDER', 'TRADE', 'QUICK', 'SPECIAL', 'REPAIR', 'HELP', 'PICKER', 'OTHER'];
      for (const [i, type] of types.entries()) expect((await lead({ type, consent: true, phone: `+7999000000${i}` })).status).toBe(201);
      expect(svc.lead.create).toHaveBeenCalledTimes(8);
    });
    it('POST /lead: one phone number is limited, whatever the address', async () => {
      for (let i = 0; i < 6; i++) expect((await post('/api/lead', `198.51.100.${70 + i}`, { type: 'HELP', consent: true, phone: '+7 999 111-22-33', rows: [] })).status).toBe(201);
      expect((await post('/api/lead', '198.51.100.90', { type: 'HELP', consent: true, phone: '89991112233', rows: [] })).status).toBe(429);
    });
    it('POST /lead: QA and CHAT have their own routes, a hand-made request with them is refused', async () => {
      for (const type of ['QA', 'CHAT']) expect((await post('/api/lead', '203.0.113.60', { type, consent: true, phone: '+79990000001', rows: [{ k: 'published', v: 'true' }] })).status).toBe(400);
      expect(svc.lead.create).not.toHaveBeenCalled();
    });
    it('POST /lead: XSS / SQL probes are refused, HTML is stripped from the rest', async () => {
      const bad = ['<img src=x onerror=alert(1)>MARK', '<svg onload=alert(1)>', "';SELECT pg_sleep(4)--", "' OR '1'='1"];
      for (const v of bad) expect((await post('/api/lead', '203.0.113.61', { type: 'HELP', consent: true, rows: [{ k: 'Комментарий', v }] })).status).toBe(400);
      expect(svc.lead.create).not.toHaveBeenCalled();
      expect((await post('/api/lead', '203.0.113.62', { type: 'HELP', consent: true, name: '<b>Иван</b>', rows: [{ k: 'Комментарий', v: 'цена < 50000, <i>срочно</i>' }] })).status).toBe(201);
      const dto = svc.lead.create.mock.calls[0][0];
      expect(dto.name).toBe('Иван');
      expect(dto.rows[0].v).toBe('цена 50000, срочно');
    });
    it('the old public forms refuse a missing or false consent as well', async () => {
      const base = { name: 'Тест', phone: '+79990000000' };
      expect((await post('/api/product/help', '203.0.113.51', { ...base, consent: false })).status).toBe(400);
      expect((await post('/api/product/help', '203.0.113.51', base)).status).toBe(400);
      expect((await post('/api/product/help', '203.0.113.51', { ...base, consent: true })).status).toBe(201);
      expect((await post('/api/product/repair-request', '203.0.113.52', { ...base, model: 'iPhone', problem: 'экран', agreeToPrivacy: false })).status).toBe(400);
      expect((await post('/api/product/trade-in-request', '203.0.113.53', base)).status).toBe(400);
      expect((await post('/api/product/trade-in-request', '203.0.113.53', { ...base, consent: true })).status).toBe(201);
      expect((await post('/api/product/course-picker', '203.0.113.54', { ...base, consent: false })).status).toBe(400);
      expect((await post('/api/product/course-picker', '203.0.113.54', { ...base, consent: true })).status).toBe(201);
    });
  });

  describe('CORS on the live app', () => {
    it('the shop origin gets credentials headers, a foreign one gets none', async () => {
      const ok = await request(app.getHttpServer()).get('/api/campaign/active').set('Origin', 'https://v2.whalestore.ru');
      expect(ok.headers['access-control-allow-origin']).toBe('https://v2.whalestore.ru');
      expect(ok.headers['access-control-allow-credentials']).toBe('true');
      const evil = await request(app.getHttpServer()).get('/api/campaign/active').set('Origin', 'https://evil.example');
      expect(evil.headers['access-control-allow-origin']).toBeUndefined();
      expect(evil.headers['access-control-allow-credentials']).toBeUndefined();
      const pre = await request(app.getHttpServer()).options('/api/lead').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'POST');
      expect(pre.headers['access-control-allow-origin']).toBeUndefined();
      const server = await request(app.getHttpServer()).get('/api/campaign/active'); // no Origin: SSR / curl
      expect(server.status).toBe(200);
    });
  });

  describe('Telegram webhook', () => {
    const hook = (header?: string) => { const r = request(app.getHttpServer()).post('/api/lead/tg-webhook').send({ callback_query: { id: '1', data: 'lead:take:x' } }); return header !== undefined ? r.set('x-telegram-bot-api-secret-token', header) : r; };
    afterEach(() => { delete process.env.TELEGRAM_WEBHOOK_SECRET; });

    it('no secret configured: closed, even for a request that sends a header', async () => {
      delete process.env.TELEGRAM_WEBHOOK_SECRET;
      expect((await hook()).status).toBe(401);
      expect((await hook('anything')).status).toBe(401);
      expect((await hook('')).status).toBe(401);
      expect(svc.lead.handleCallback).not.toHaveBeenCalled();
    });
    it('secret configured: only the matching header is processed', async () => {
      process.env.TELEGRAM_WEBHOOK_SECRET = 'wh-secret-for-tests';
      expect((await hook()).status).toBe(401);
      expect((await hook('wrong')).status).toBe(401);
      expect((await hook('wh-secret-for-tests-x')).status).toBe(401);
      expect(svc.lead.handleCallback).not.toHaveBeenCalled();
      expect((await hook('wh-secret-for-tests')).status).toBe(200);
      expect(svc.lead.handleCallback).toHaveBeenCalledTimes(1);
    });
  });
});
