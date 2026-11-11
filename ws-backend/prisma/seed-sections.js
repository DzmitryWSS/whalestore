// Сид для подгрупп разделов (модель Subgroup): стартовые вкладки «Аксессуаров» — те, что раньше были зашиты в коде сайта.
// Идемпотентный: запускать можно повторно, правки из админки не затираются (при совпадении адреса ничего не меняется).
//   node prisma/seed-sections.js   (npm run seed:sections)  — после `prisma migrate deploy`
// Разделы и товары НЕ сидируются: подгруппы создаются только для уже существующего раздела с адресом aksessuary.
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const ACCESSORIES = [
  ['Чехлы', 'chekhly', 'чехол, case, бампер'],
  ['Защитные стёкла', 'zashchitnye-stekla', 'стекл, glass, плёнк, пленк'],
  ['Зарядки', 'zaryadki', 'адаптер, adapter, зарядн, charger, блок питания, power'],
  ['Кабели', 'kabeli', 'кабел, cable, шнур'],
  ['MagSafe', 'magsafe', 'magsafe'],
  ['Наушники', 'naushniki', 'airpods, наушник, headphone, buds'],
  ['Трекеры', 'trekery', 'airtag, метк, tracker'],
  ['Стилусы', 'stilusy', 'стилус, pencil'],
];

(async () => {
  const cat = await prisma.category.findUnique({ where: { slug: 'aksessuary' } });
  if (!cat) {
    console.log('Раздел «aksessuary» не найден — подгруппы не созданы (создайте раздел в админке и запустите сид снова)');
    return;
  }
  let n = 0;
  for (const [i, [name, slug, keywords]] of ACCESSORIES.entries()) {
    const row = await prisma.subgroup.upsert({
      where: { categoryId_slug: { categoryId: cat.id, slug } },
      update: {},
      create: { categoryId: cat.id, name, slug, keywords, order: i },
    });
    if (row) n++;
  }
  console.log(`Подгруппы раздела «${cat.name}»: ${n}`);
})().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
