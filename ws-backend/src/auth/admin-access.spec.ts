import './test-env';
import * as request from 'supertest';
import { CanActivate, ExecutionContext, INestApplication, UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { AdminService } from 'src/admin/admin.service';
import { BannerController } from 'src/banner/banner.controller';
import { BannerService } from 'src/banner/banner.service';
import { ConditionController as CategoryController } from 'src/category/condition.controller';
import { ConditionService as CategoryService } from 'src/category/condition.service';
import { BlogController } from 'src/blog/blog.controller';
import { BlogService } from 'src/blog/blog.service';
import { OrderService } from 'src/bot/bot.service';
import { InfoController } from 'src/info/info.controller';
import { InfoService } from 'src/info/info.service';
import { PrismaService } from 'src/prisma.service';
import { ProductController } from 'src/product/product.controller';
import { ProductService } from 'src/product/product.service';
import { ServiceModelController } from 'src/service-model/service-model.controller';
import { ServiceModelService } from 'src/service-model/service-model.service';
import { SimtypeController } from 'src/simtype/simtype.controller';
import { SimtypeService } from 'src/simtype/simtype.service';
import { StaffGuard } from 'src/staff/staff.guard';
import { UsersController } from 'src/users/users.controller';
import { UsersService } from 'src/users/users.service';
import { UserGuard } from './user.guard';
import { adminSecret, signAdminToken } from './admin-token';

const SHARED = process.env.JWT_REFRESH_SECRET as string;
const ADMINS: Record<string, any> = {
  boss: { id: 'a1', username: 'boss', role: 'OWNER', active: true },
  manager: { id: 'a2', username: 'manager', role: 'MANAGER', active: true },
  content: { id: 'a3', username: 'content', role: 'CONTENT', active: true },
  guest: { id: 'a4', username: 'guest', role: 'GUEST', active: true }, // a role that owns no section
  off: { id: 'a5', username: 'off', role: 'OWNER', active: false },
};

// every method of a mocked service is a spy, so "the service was never called" can be asserted
// ('then' and the Nest lifecycle hooks must stay undefined, or the object is taken for a promise / a hook owner)
const NOT_MOCKED = ['then', 'onModuleInit', 'onModuleDestroy', 'onApplicationBootstrap', 'onApplicationShutdown', 'beforeApplicationShutdown'];
const mockService = () => { const m: Record<string, jest.Mock> = {}; return new Proxy(m, { get: (t, k: string | symbol) => (typeof k === 'symbol' || NOT_MOCKED.includes(k) ? undefined : (t[k] ??= jest.fn(async () => ({ ok: true })))) }); };

// [method, path] of every write route that must need an administrator; guard = which guard protects it
const PROTECTED: [string, string, 'staff' | 'admin'][] = [
  ['post', '/api/product', 'staff'], ['patch', '/api/product/variant/v1', 'staff'], ['patch', '/api/product/5', 'staff'],
  ['delete', '/api/product/variant/remove/v1', 'staff'], ['delete', '/api/product/variant/v1/images/i1', 'staff'], ['delete', '/api/product/5', 'staff'],
  // legacy order intake: no site caller, trusted client prices and the owner (userId) — staff with the «orders» section only
  ['post', '/api/product/send-order2/u1', 'staff'], ['post', '/api/product/send-order3/u1', 'staff'], ['post', '/api/product/send-order4', 'staff'], ['post', '/api/product/quick-order', 'staff'],
  ['post', '/api/blog', 'admin'], ['patch', '/api/blog/b1', 'admin'], ['delete', '/api/blog/b1', 'admin'],
  ['post', '/api/info', 'admin'], ['patch', '/api/info/3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90', 'admin'], ['delete', '/api/info/3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90', 'admin'],
  ['post', '/api/service-model', 'admin'], ['patch', '/api/service-model/s1', 'admin'], ['delete', '/api/service-model/s1', 'admin'],
  ['post', '/api/simtype', 'admin'], ['patch', '/api/simtype/s1', 'admin'], ['delete', '/api/simtype/s1', 'admin'],
  ['delete', '/api/banner/b1', 'admin'],
  ['get', '/api/category/set-slug', 'admin'], // a GET that writes to the database

  ['get', '/api/users', 'admin'], ['get', '/api/users/u1', 'admin'], ['post', '/api/users/reset-password', 'admin'],
];
// routes that stay open: the public site and the public registration use them
const PUBLIC: [string, string][] = [
  ['get', '/api/product/slug/x'], ['get', '/api/product/all/1/10'], ['get', '/api/product/search/iphone'], ['get', '/api/blog/all/1/3'], ['get', '/api/blog/slug/x'],
  ['get', '/api/category'], ['get', '/api/info'], ['get', '/api/simtype'], ['get', '/api/service-model/slug/x'], ['get', '/api/banner'], ['post', '/api/users'],
];

describe('admin write routes: who gets in', () => {
  let app: INestApplication;
  const jwt = new JwtService({}); // only used here to mint tokens
  const services: Record<string, any> = { product: mockService(), category: mockService(), blog: mockService(), info: mockService(), sm: mockService(), sim: mockService(), banner: mockService(), users: mockService() };
  const called = () => Object.values(services).reduce((n, s: any) => n + Object.values(s).reduce((m: number, f: any) => m + f.mock.calls.length, 0), 0);
  const send = (method: string, path: string, token?: string) => {
    const r = (request(app.getHttpServer()) as any)[method](path).send({});
    return token ? r.set('Authorization', `Bearer ${token}`) : r;
  };

  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      imports: [JwtModule.register({})],
      controllers: [ProductController, CategoryController, BlogController, InfoController, ServiceModelController, SimtypeController, BannerController, UsersController],
      providers: [
        { provide: ProductService, useValue: services.product }, { provide: OrderService, useValue: mockService() },
        { provide: CategoryService, useValue: services.category }, { provide: BlogService, useValue: services.blog }, { provide: InfoService, useValue: services.info },
        { provide: ServiceModelService, useValue: services.sm }, { provide: SimtypeService, useValue: services.sim },
        { provide: BannerService, useValue: services.banner }, { provide: UsersService, useValue: services.users },
        { provide: AdminService, useValue: { findAdminByUsername: async (u: string) => ADMINS[u] ?? null } },
        { provide: PrismaService, useValue: { admin: { findUnique: async ({ where }: any) => ADMINS[where.username] ?? null } } },
        StaffGuard,
      ],
    }).compile();
    app = mod.createNestApplication();
    app.setGlobalPrefix('api'); // as in main.ts
    await app.init();
  }, 30000); // the first run after a change compiles every imported service: more than jest's default 5 s
  afterAll(() => app.close());
  beforeEach(() => Object.values(services).forEach((s: any) => Object.values(s).forEach((f: any) => f.mockClear())));

  // ---- tokens an attacker can obtain or forge
  const attackTokens = () => ({
    'no token': undefined,
    'garbage': 'not.a.jwt',
    // POST /users hands out this token to anyone; its username is the e-mail/login the attacker registered — here the name of a real admin
    'site-user token (kind=user) named like an admin': jwt.sign({ sub: 'u1', username: 'boss', kind: 'user' }, { secret: SHARED, expiresIn: '15m' }),
    'old-style site-user token (no kind) named like an admin': jwt.sign({ sub: 'u1', username: 'boss' }, { secret: SHARED, expiresIn: '15m' }),
    'kind=admin claim forged on a token signed with the shared key': jwt.sign({ sub: 'u1', username: 'boss', kind: 'admin' }, { secret: SHARED, expiresIn: '15m' }),
    'old admin token (shared key + role, issued before the change)': jwt.sign({ username: 'boss', sub: 'a1', role: 'OWNER' }, { secret: SHARED, expiresIn: '7d' }),
    'expired admin token': jwt.sign({ username: 'boss', sub: 'a1', role: 'OWNER', kind: 'admin' }, { secret: adminSecret(), expiresIn: -10 }),
    'admin token with a broken signature': signAdminToken(jwt, ADMINS.boss).replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')),
    'admin token of a deactivated account': signAdminToken(jwt, ADMINS.off),
    'admin token of an account that does not exist': signAdminToken(jwt, { id: 'x', username: 'ghost', role: 'OWNER' }),
  });

  describe.each(PROTECTED)('%s %s', (method, path) => {
    it.each(Object.entries(attackTokens()))('denies: %s', async (_name, token) => {
      const res = await send(method, path, token);
      expect([401, 403]).toContain(res.status);
      expect(called()).toBe(0); // the handler / service never ran
    });

    it('lets in a valid administrator token', async () => {
      const res = await send(method, path, signAdminToken(jwt, ADMINS.boss));
      expect([401, 403]).not.toContain(res.status);
    });
  });

  it('product writes follow the role system: MANAGER and CONTENT own «goods», an unknown role does not', async () => {
    for (const who of ['boss', 'manager', 'content']) {
      const res = await send('patch', '/api/product/variant/v1', signAdminToken(jwt, ADMINS[who]));
      expect([401, 403]).not.toContain(res.status);
    }
    expect(services.product.updateVariant).toHaveBeenCalledTimes(3);
    services.product.updateVariant.mockClear();
    const denied = await send('patch', '/api/product/variant/v1', signAdminToken(jwt, ADMINS.guest));
    expect(denied.status).toBe(403);
    expect(services.product.updateVariant).not.toHaveBeenCalled();
  });

  it('legacy order intake follows the role system: «orders» belongs to OWNER and MANAGER, not to CONTENT', async () => {
    for (const who of ['boss', 'manager']) expect([401, 403]).not.toContain((await send('post', '/api/product/send-order4', signAdminToken(jwt, ADMINS[who]))).status);
    expect((await send('post', '/api/product/send-order4', signAdminToken(jwt, ADMINS.content))).status).toBe(403);
    expect(services.product.sendOrderToEmail4).toHaveBeenCalledTimes(2);
  });

  it('the price change reaches the service only with an administrator token', async () => {
    await send('patch', '/api/product/variant/v1', attackTokens()['site-user token (kind=user) named like an admin']);
    expect(services.product.updateVariant).not.toHaveBeenCalled();
    await send('patch', '/api/product/variant/v1', signAdminToken(jwt, ADMINS.boss));
    expect(services.product.updateVariant).toHaveBeenCalledWith('v1', expect.anything());
  });

  it.each(PUBLIC)('%s %s stays public', async (method, path) => {
    const res = await send(method, path);
    expect([401, 403]).not.toContain(res.status);
  });

  describe('UserGuard (site-user cookie token)', () => {
    const guard = () => new UserGuard(jwt, { findUserById: async (id: string) => (id === 'u1' ? { id: 'u1', email: 'u@x.ru' } : null) } as any);
    const ctx = (token: string): ExecutionContext => ({ switchToHttp: () => ({ getRequest: () => ({ cookies: { access_token: token } }) }) }) as any;
    const ok = async (token: string) => (guard() as CanActivate).canActivate(ctx(token));

    it('accepts site-user tokens, new and old', async () => {
      await expect(ok(jwt.sign({ sub: 'u1', username: 'u@x.ru', kind: 'user' }, { secret: SHARED }))).resolves.toBe(true);
      await expect(ok(jwt.sign({ sub: 'u1', username: 'u@x.ru' }, { secret: SHARED }))).resolves.toBe(true);
    });
    it('refuses admin tokens, old and new', async () => {
      await expect(ok(jwt.sign({ sub: 'u1', username: 'boss', role: 'OWNER' }, { secret: SHARED }))).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(ok(jwt.sign({ sub: 'u1', username: 'boss', kind: 'admin' }, { secret: SHARED }))).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(ok(signAdminToken(jwt, ADMINS.boss))).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });
});
