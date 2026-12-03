// Сид для модели StaticAccessory: готовые аксессуары сайта, которые раньше были зашиты в код (ws-f/lib/accessories-data.js).
// Идемпотентный: повторный запуск ничего не затирает — существующие записи (по slug) не меняются, правки из админки остаются.
//   node prisma/seed-static-accessories.js   (npm run seed:acc)  — после `prisma migrate deploy`
// Товары каталога НЕ сидируются.
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const PHONES = [
  ['iphone-18-pro', 'iPhone 18 Pro'], ['iphone-18-pro-max', 'iPhone 18 Pro Max'], ['iphone-18', 'iPhone 18'],
  ['iphone-17-pro-max', 'iPhone 17 Pro Max'], ['iphone-17-pro', 'iPhone 17 Pro'], ['iphone-17', 'iPhone 17'], ['iphone-air', 'iPhone Air'],
  ['iphone-16-pro-max', 'iPhone 16 Pro Max'], ['iphone-16-plus', 'iPhone 16 Plus'], ['iphone-15-pro', 'iPhone 15 Pro'],
  ['iphone-15', 'iPhone 15'], ['samsung-galaxy-s25', 'Galaxy S25'],
];
const IPH = PHONES.filter(x => /^iphone/.test(x[0])).map(x => x[0]);
const ALLPH = PHONES.map(x => x[0]);
const WHITE = ['Белый', '#F2F2F0'];

const items = [];
const add = (key, title, sub, price, fits, o = {}) => items.push({
  slug: `acc-${key}`, title, sub, price, fits,
  brand: o.brand || 'Apple', isHit: !!o.hit, colorName: (o.color || ['', '#E6E9EE'])[0], colorHex: (o.color || ['', '#E6E9EE'])[1],
});

PHONES.forEach(([key, name]) => {
  const sam = /samsung/.test(key);
  add(`case-${key}`, (sam ? 'Чехол прозрачный для ' : 'Чехол Clear Case с MagSafe для ') + name, 'case', sam ? 1490 : 1990, [key], { brand: sam ? 'Samsung' : 'Apple', color: ['Прозрачный', '#E6EEF6'] });
  add(`glass-${key}`, 'Защитное стекло для ' + name, 'glass', 990, [key], { brand: 'Whale Store' });
});
add('apple-20w', 'Apple 20W USB-C Power Adapter', 'charger', 2490, ALLPH, { hit: true, color: WHITE });
add('usbc-cable', 'Кабель USB-C — USB-C, 1 м', 'cable', 1290, ALLPH, { color: WHITE });
add('magsafe', 'Зарядное устройство MagSafe, 1 м', 'magsafe', 4490, IPH, { color: WHITE });
add('airtag', 'AirTag', 'tracker', 3490, IPH, { color: WHITE });
add('samsung-25w', 'Samsung 25W Power Adapter', 'charger', 1990, ['samsung-galaxy-s25'], { brand: 'Samsung', color: ['Чёрный', '#2B2B2E'] });

(async () => {
  let created = 0;
  for (const [i, it] of items.entries()) {
    const exists = await prisma.staticAccessory.findUnique({ where: { slug: it.slug }, select: { id: true } });
    await prisma.staticAccessory.upsert({ where: { slug: it.slug }, update: {}, create: { ...it, sort: i } });
    if (!exists) created++;
  }
  console.log(`Аксессуары сайта: всего ${items.length}, создано ${created}, уже были ${items.length - created}`);
})().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
