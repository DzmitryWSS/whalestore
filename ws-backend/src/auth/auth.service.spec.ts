import './test-env';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { StaffGuard } from 'src/staff/staff.guard';
import { Reflector } from '@nestjs/core';
import { verifyAdminToken } from './admin-token';

jest.mock('argon2', () => ({ verify: jest.fn(), hash: jest.fn() }));

const HASH = 'HASH-MUST-NEVER-BE-LOGGED';
const admin = { id: 'a1', username: 'boss', password: HASH, name: 'Boss', role: 'OWNER', active: true, createdAt: new Date() };

describe('admin login', () => {
  const jwt = new JwtService({});
  const prisma: any = { admin: { findUnique: jest.fn(async ({ where }: any) => (where.username === 'boss' ? admin : null)) } };
  const svc = new AuthService(prisma, jwt, jwt);
  let logs: jest.SpyInstance[];

  beforeEach(() => {
    (argon2.verify as jest.Mock).mockReset().mockResolvedValue(true);
    logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) => jest.spyOn(console, m).mockImplementation(() => undefined));
  });
  afterEach(() => logs.forEach((s) => s.mockRestore()));

  const logged = () => JSON.stringify(logs.flatMap((s) => s.mock.calls));

  it('returns the same shape as before and a token that only the admin guard accepts', async () => {
    const res: any = await svc.loginAdmin('boss', 'pw');
    expect(Object.keys(res).sort()).toEqual(['access_token', 'name', 'role']);
    expect(res).toMatchObject({ role: 'OWNER', name: 'Boss' });
    await expect(verifyAdminToken(jwt, res.access_token)).resolves.toMatchObject({ username: 'boss', kind: 'admin', role: 'OWNER' });
    expect(() => jwt.verify(res.access_token, { secret: process.env.JWT_REFRESH_SECRET })).toThrow(); // not valid with the key site users share
    // end to end: that token passes StaffGuard (the login → guarded call chain)
    const guard = new StaffGuard(jwt, prisma, new Reflector());
    const ctx = { switchToHttp: () => ({ getRequest: () => ({ headers: { authorization: `Bearer ${res.access_token}` } }) }), getHandler: () => () => 0, getClass: () => class { } } as unknown as ExecutionContext;
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
  });

  it('never writes the admin row, the password hash or the check result to the log', async () => {
    await svc.loginAdmin('boss', 'pw');
    (argon2.verify as jest.Mock).mockResolvedValue(false);
    await svc.loginAdmin('boss', 'wrong');
    await svc.loginAdmin('nobody', 'pw');
    expect(logged()).not.toContain(HASH);
    expect(logged()).not.toContain('boss');
    expect(logs.every((s) => s.mock.calls.length === 0)).toBe(true);
  });

  it('wrong password, unknown user and deactivated account give no token', async () => {
    (argon2.verify as jest.Mock).mockResolvedValue(false);
    expect(await svc.loginAdmin('boss', 'wrong')).toBeNull();
    (argon2.verify as jest.Mock).mockResolvedValue(true);
    expect(await svc.loginAdmin('nobody', 'pw')).toBeNull();
    prisma.admin.findUnique.mockResolvedValueOnce({ ...admin, active: false });
    expect(await svc.loginAdmin('boss', 'pw')).toBeNull();
  });
});

describe('POST /auth/refresh (site users only)', () => {
  const jwt = new JwtService({});
  const svc = new AuthService({} as any, jwt, jwt);
  const users: any = { findUserById: async (id: string) => (id === 'u1' ? { id: 'u1', email: 'u@x.ru' } : null) };
  const ctrl = new AuthController(svc, jwt, users);
  const res: any = { cookie: jest.fn() };
  const refresh = (token: string) => ctrl.refresh({ cookies: { refresh_token: token } }, res);
  const SHARED = process.env.JWT_REFRESH_SECRET as string;

  it('renews a site-user session', async () => {
    const { refreshToken } = await svc.getTokens(1 as any, 'u1');
    // getTokens signs { sub, username, kind: 'user' }; the stored user is looked up by sub
    const t = jwt.sign({ sub: 'u1', username: 'u@x.ru', kind: 'user' }, { secret: SHARED });
    await expect(refresh(t)).resolves.toMatchObject({ id: 'u1' });
    expect(refreshToken).toBeTruthy();
  });
  it('refuses admin-type tokens', async () => {
    await expect(refresh(jwt.sign({ sub: 'u1', username: 'boss', role: 'OWNER' }, { secret: SHARED }))).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(refresh(jwt.sign({ sub: 'u1', username: 'boss', kind: 'admin' }, { secret: SHARED }))).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
