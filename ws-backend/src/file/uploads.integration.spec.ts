// Uploads through the real AppModule (real multer, real FileService, real static file server, real PostgreSQL) — files go to a temp directory.
// Run with `npm run test:integration`; needs INTEGRATION_DB_URL (an isolated database whose name contains "test"). Skipped otherwise.
import '../auth/test-env';
const DB = process.env.INTEGRATION_DB_URL || '';
if (DB) {
  process.env.DATABASE_URL = DB;
  process.env.TELEGRAM_BOT_TOKEN = ''; process.env.TELEGRAM_CHAT_ID = ''; process.env.TELEGRAM_WEBHOOK_URL = '';
}
import * as request from 'supertest';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as cookieParser from 'cookie-parser';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const d = DB && /test/i.test(new URL(DB).pathname) ? describe : describe.skip;

const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(64)]);
const svg = (inner = '<rect width="1" height="1"/>') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`);

d('uploads on the real app', () => {
  let app: INestApplication;
  let tmp: string;
  let cwd: string;
  let token: string;
  let prisma: any;
  const stored = () => (existsSync(join(tmp, 'uploads', 'image')) ? readdirSync(join(tmp, 'uploads', 'image')) : []);
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    cwd = process.cwd();
    tmp = mkdtempSync(join(tmpdir(), 'ws-uploads-it-'));
    process.chdir(tmp); // FileService and the static file server resolve ./uploads against the working directory
    const { AppModule } = await import('src/app.module');
    const { AdminService } = await import('src/admin/admin.service');
    const { PrismaService } = await import('src/prisma.service');
    // booted the way main.ts does it (NestFactory + listen): the static file server only registers itself on a real bootstrap
    app = await NestFactory.create(AppModule, { logger: false });
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    await app.listen(0);
    prisma = app.get(PrismaService);
    const tables: { tablename: string }[] = await prisma.$queryRawUnsafe(`select tablename from pg_tables where schemaname = 'public' and tablename not like '\\\\_prisma%'`);
    await prisma.$executeRawUnsafe(`truncate ${tables.map((t) => `"${t.tablename}"`).join(',')} restart identity cascade`);
    await app.get(AdminService).create({ username: 'owner', password: 'Test-pass-12345' } as any);
    token = (await http().post('/api/auth/login-admin').send({ username: 'owner', password: 'Test-pass-12345' })).body.access_token;
  }, 60000);
  afterAll(async () => { await app?.close(); process.chdir(cwd); rmSync(tmp, { recursive: true, force: true }); });

  const banner = (pc: Buffer, pcName = 'a.png', auth: string | null = token) => {
    const r = http().post('/api/banner').field('title', 't').field('description', 'd')
      .attach('imgPc', pc, { filename: pcName, contentType: 'image/png' }).attach('imgMobile', PNG, { filename: 'm.png', contentType: 'image/png' });
    return auth ? r.set('Authorization', `Bearer ${auth}`) : r;
  };

  it('a page or script renamed to .png is refused: 400, nothing on disk', async () => {
    const res = await banner(Buffer.from('<html><script>alert(document.cookie)</script></html>'), 'photo.png');
    expect(res.status).toBe(400);
    expect(stored()).toHaveLength(0);
  });

  it('a real image is stored under a name from its content and served with the protective headers', async () => {
    const res = await banner(PNG, 'evil.html');
    expect(res.status).toBe(201);
    expect(res.body.imgPc).toMatch(/^image\/[0-9a-f-]{36}\.png$/);
    expect(stored()).toHaveLength(2);
    const file = await http().get(`/${res.body.imgPc}`);
    expect(file.status).toBe(200);
    expect(file.headers['x-content-type-options']).toBe('nosniff');
    expect(file.headers['content-security-policy']).toContain('sandbox');
    expect(file.headers['content-type']).toContain('image/png');
  });

  it('SVG: banners and category icons may be SVG, without scripts', async () => {
    expect((await banner(svg(), 'logo.svg')).status).toBe(201);
    const bad = await banner(svg('<script>alert(1)</script>'), 'logo.svg');
    expect(bad.status).toBe(400);
    expect(bad.body.message).toContain('SVG');
    const icon = await http().post('/api/category').set('Authorization', `Bearer ${token}`).field('name', 'Смартфоны').attach('icon', svg(), { filename: 'i.svg', contentType: 'image/svg+xml' });
    expect(icon.status).toBe(201);
  });

  it('a file over the size limit is refused with 413 (the limit is applied while the upload is read)', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(16 * 1024 * 1024)]);
    const res = await banner(big);
    expect(res.status).toBe(413);
  });

  it('an upload without an administrator token is refused before the file is read', async () => {
    const before = stored().length;
    expect([401, 403]).toContain((await banner(PNG, 'a.png', null)).status);
    expect(stored()).toHaveLength(before);
  });

  it('public registration: an avatar that is not an image is refused and no account is created', async () => {
    const res = await http().post('/api/users').field('email', 'new@example.test').field('password', 'pw').attach('avatar', Buffer.from('<?php system($_GET[1]); ?>'), { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
    const ok = await http().post('/api/users').field('email', 'new@example.test').field('password', 'pw').attach('avatar', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(ok.status).toBe(201);
    expect(await prisma.user.count()).toBe(1);
  });
});
