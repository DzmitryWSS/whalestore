import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { botKeyMatches } from './bot-key';
import { StaffGuard } from './staff.guard';

const KEY = 'k'.repeat(32);
const ctx = (headers: any, section?: string) => {
  const handler = () => undefined;
  if (section) Reflect.defineMetadata('admin:section', { key: section }, handler);
  const req: any = { headers };
  return { req, c: { switchToHttp: () => ({ getRequest: () => req }), getHandler: () => handler, getClass: () => class { } } as any };
};
const guard = () => new StaffGuard({} as any, {} as any, new Reflector());

describe('bot key', () => {
  beforeEach(() => { process.env.BOT_API_KEY = KEY; });
  afterAll(() => { delete process.env.BOT_API_KEY; });

  it('matches only the exact key', () => {
    expect(botKeyMatches(KEY)).toBe(true);
    expect(botKeyMatches(KEY + 'x')).toBe(false);
    expect(botKeyMatches('')).toBe(false);
    expect(botKeyMatches(undefined)).toBe(false);
  });
  it('is disabled when not set or too short', () => {
    delete process.env.BOT_API_KEY;
    expect(botKeyMatches('')).toBe(false);
    process.env.BOT_API_KEY = 'short';
    expect(botKeyMatches('short')).toBe(false);
  });
  it('lets the bot into the tg section as "bot"', async () => {
    const { req, c } = ctx({ 'x-bot-key': KEY }, 'tg');
    await expect(guard().canActivate(c)).resolves.toBe(true);
    expect(req.admin.username).toBe('bot');
  });
  it('rejects a wrong key', async () => {
    await expect(guard().canActivate(ctx({ 'x-bot-key': 'nope' }, 'tg').c)).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('keeps the bot out of other sections and unmarked routes', async () => {
    await expect(guard().canActivate(ctx({ 'x-bot-key': KEY }, 'staff').c)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(guard().canActivate(ctx({ 'x-bot-key': KEY }).c)).rejects.toBeInstanceOf(ForbiddenException);
  });
});
