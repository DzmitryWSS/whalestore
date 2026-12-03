// run: node --test lib/seo-helpers.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { applyOverride, overrideOf, cutDescription, productTitle, productDescription, faqLd, breadcrumbLd, ldJson, plainText } from './seo.js'
import { ROBOTS_OPEN } from './noindex.js'

test('admin overrides replace only the filled fields', () => {
  const base = { title: 'T', description: 'D' }
  assert.deepEqual(applyOverride(base, { t: '  ', d: 'Новое описание' }), { title: 'T', description: 'Новое описание' })
  assert.deepEqual(applyOverride(base, null), base)
  assert.equal(overrideOf({ pages: { home: { t: 'x' } } }, 'pages', 'home').t, 'x')
  assert.equal(overrideOf({}, 'cats', 'smartfony'), null)
})

test('a pasted description becomes a meta description: headings skipped, whole sentences, ≤ 160', () => {
  const text = 'Купить iPhone 18 Pro в Санкт-Петербурге\n\niPhone 18 Pro — компактный флагман Apple 2026 года с экраном 6,3 дюйма. Впервые у основной камеры появилась регулируемая диафрагма. В Whale Store — оригинальные iPhone 18 Pro на 256 ГБ, 512 ГБ, 1 ТБ и 2 ТБ.\n\nЧто нового\n\n• Регулируемая диафрагма.'
  const d = cutDescription(text)
  assert.ok(d.length <= 160, d)
  assert.ok(d.startsWith('iPhone 18 Pro — компактный'), d)
  assert.ok(!d.includes('Купить iPhone 18 Pro в Санкт-Петербурге'))
  assert.match(cutDescription('слово '.repeat(60)), /…$/)
})

test('product title fits in 75 characters and keeps the name', () => {
  for (const n of ['iPhone 17', 'Apple iPhone 18 Pro Max', 'Мультистайлер Dyson Airwrap Complete Long HS05 Nickel/Copper']) {
    const t = productTitle(n)
    assert.ok(t.includes(n), t)
    assert.ok(t.length <= 75 || t === `${n} | Whale Store`, t)
  }
  assert.equal(productTitle('iPhone 17'), 'Купить iPhone 17 в СПб — оригинал, рассрочка 0-0-36 | Whale Store')
})

test('product description: the short description, then the text, then the template', () => {
  const short = 'Флагман Apple 2026 года: экран 6,9″, чип A20 Pro, камера с регулируемой диафрагмой и до 30 часов работы.'
  assert.equal(productDescription({ variants: [{ description: '' }, { description: short }] }, 'X'), short)
  assert.match(productDescription({ description: 'Коротко' }, 'iPhone 15'), /^iPhone 15: оригинал/)
})

test('FAQPage only for answered questions; JSON-LD cannot close the script tag', () => {
  assert.equal(faqLd([{ q: '', a: 'x' }]), null)
  const ld = faqLd([{ q: 'Техника оригинальная?', a: '**Да.** Проверяем каждое устройство.' }])
  assert.equal(ld.mainEntity.length, 1)
  assert.equal(ld.mainEntity[0].acceptedAnswer.text, 'Да. Проверяем каждое устройство.')
  assert.ok(!ldJson({ a: '</script>' }).includes('</script>'))
  assert.equal(plainText('• пункт'), 'пункт')
})

test('breadcrumbs carry absolute addresses in order', () => {
  const b = breadcrumbLd([['Главная', '/'], ['Каталог', '/catalog']])
  assert.equal(b.itemListElement[1].position, 2)
  assert.equal(b.itemListElement[1].item, 'https://whalestore.ru/catalog')
})

test('robots: parameters and service pages closed, product photos open, Clean-param for Yandex', () => {
  for (const line of ['Disallow: /cart', 'Disallow: /checkout', 'Disallow: /thank-you', 'Disallow: /admin', 'Allow: /_next/image?', 'Allow: /api/cutout?']) assert.ok(ROBOTS_OPEN.includes(line), line)
  assert.match(ROBOTS_OPEN, /Clean-param: utm_source/)
})

test('sitemap is built from the database and no static file shadows it; thank-you is closed', () => {
  const sm = readFileSync(new URL('../app/sitemap.js', import.meta.url), 'utf8')
  assert.match(sm, /\/product\/all\//)
  assert.ok(!/thank-you'/.test(sm.split('const PAGES')[1].split(']\n\n')[0]))
  assert.ok(!existsSync(new URL('../public/sitemap.xml', import.meta.url)), 'public/sitemap.xml shadows app/sitemap.js')
  assert.match(readFileSync(new URL('../app/(root)/thank-you/layout.jsx', import.meta.url), 'utf8'), /index: false/)
})

test('pages that used to inherit the home page canonical have their own <head>', () => {
  assert.match(readFileSync(new URL('../app/(root)/blog/[slug]/page.jsx', import.meta.url), 'utf8'), /generateMetadata/)
  assert.match(readFileSync(new URL('../app/(root)/rassrochka-i-kredit/page.jsx', import.meta.url), 'utf8'), /\/rassrochka-i-kredit/)
})

test('admin redirects: paths cleaned, loops / service routes / home dropped, chains resolved', async () => {
  const { redirectMap, cleanPath } = await import('./seo.js')
  assert.equal(cleanPath('https://whalestore.ru/product/x/?a=1#b'), '/product/x')
  assert.equal(cleanPath('whalestore.ru/old'), '/old')
  const m = redirectMap([
    { from: '/a', to: '/b' }, { from: '/b', to: '/c' },
    { from: '/x', to: '/y' }, { from: '/y', to: '/x' },
    { from: '/', to: '/z' }, { from: '/api/foo', to: '/' }, { from: '/admin-seo', to: '/' },
    { from: '/same', to: '/same' }, { from: '', to: '/q' },
  ])
  assert.equal(m.get('/a'), '/c')
  assert.ok(!m.has('/x') && !m.has('/y') && !m.has('/') && !m.has('/api/foo') && !m.has('/admin-seo') && !m.has('/same'))
})

test('counter codes: only the right formats get through, a pasted <meta> tag is reduced to its code', async () => {
  const { validCodes } = await import('./seo.js')
  const c = validCodes({ ga4: 'G-ABC123XYZ', bing: '<meta name="msvalidate.01" content="0123456789abcdef0123456789abcdef" />', google: 'x"><script>alert(1)</script>', yandex: '36bf403e06934b8d' })
  assert.deepEqual(c, { ga4: 'G-ABC123XYZ', bing: '0123456789ABCDEF0123456789ABCDEF', yandex: '36bf403e06934b8d' })
  assert.deepEqual(validCodes(null), {})
})

test('product SEO from the admin is found by its clean address', async () => {
  const { productOverride } = await import('./seo.js')
  assert.deepEqual(productOverride({ products: { 'iphone-17': { t: 'T', noindex: true } } }, 'iphone-17?variant=1'), { t: 'T', noindex: true })
  assert.deepEqual(productOverride({}, 'x'), {})
  assert.deepEqual(productOverride('', 'x'), {})
})
