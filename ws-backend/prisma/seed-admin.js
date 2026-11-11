// Сид для новых разделов админки (настройки сайта, акции, и т.д.). Идемпотентный: можно запускать повторно.
//   node prisma/seed-admin.js            (npm run seed:admin) — настройки + акции (то, что нужно сайту)
//   SEED_DEMO=1 node prisma/seed-admin.js — ещё и демо-данные (промокоды, Б/У, отзывы) из макета; на проде не нужно
// Товары НЕ сидируются.
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();
const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed-data/admin-seed.json'), 'utf8'));
const D = raw.D;

const settings = {
  price: { round: D.round, pay: D.pay },
  tradein: D.ti,
  svc: D.svc,
  bonus: D.bonus,
  content: D.content,
  home: { blocks: D.home.blocks, news: [], hits: [], order: {} },
  delivery: D.delivery,
  faq: D.faq,
  bot: D.bot,
  seo: D.seo,
  legal: D.legal,
  repair: D.repair,
  so: D.so,
  tg: { ...D.tg, token: '', chat: '', connected: false, log: [] },
  notify: { ...D.notify, token: '', chat: '', connected: false, log: [] },
  exports: D.exports,
  feeds: D.feeds,
};

async function main() {
  // setting уже есть в базе — не затираем то, что владелец изменил в админке
  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log(`✔ настройки: ${Object.keys(settings).length}`);

  if ((await prisma.campaign.count()) === 0) {
    for (const b of D.banners) {
      await prisma.campaign.create({
        data: { title: b.title, text: b.text, link: b.link, place: b.place === 'hero' ? 'HERO' : 'PROMO', from: b.from ? new Date(b.from) : null, to: b.to ? new Date(b.to + 'T23:59:59') : null, on: b.on },
      });
    }
    console.log(`✔ акции и баннеры: ${D.banners.length}`);
  }

  if (process.env.SEED_DEMO) {
    for (const p of D.promos) {
      await prisma.promo.upsert({ where: { code: p.code }, update: {}, create: { code: p.code, type: p.type === 'pct' ? 'PCT' : 'RUB', value: p.val, minSum: p.min, until: p.until ? new Date(p.until) : null, limit: p.limit, on: p.on } });
    }
    if ((await prisma.usedDevice.count()) === 0) {
      for (const [i, u] of D.used.entries()) {
        await prisma.usedDevice.create({ data: { name: u.name, memory: u.mem, color: u.color, hex: u.hex, price: u.price, condition: u.cond, battery: u.bat, kit: u.kit, warranty: u.war, inStock: u.stock, note: u.note, sort: i } });
      }
    }
    if ((await prisma.review.count()) === 0) {
      for (const r of D.reviews) {
        await prisma.review.create({ data: { productName: r.pname, author: r.author, rating: r.r, text: r.t, reply: r.reply, status: r.st === 'Опубликован' ? 'PUBLISHED' : 'PENDING' } });
      }
      for (const q of D.questions) {
        await prisma.question.create({ data: { productName: q.pname, question: q.q, answer: q.a, status: q.st === 'Опубликован' ? 'PUBLISHED' : 'PENDING' } });
      }
    }
    console.log('✔ демо-данные добавлены');
  }
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
