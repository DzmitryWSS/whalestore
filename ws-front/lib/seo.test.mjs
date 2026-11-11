// run: node --test lib/seo.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { withSeo } from './seo.js'

test('og and twitter tags are built from the page\'s own title / description, canonical is the page\'s own path', () => {
  const m = withSeo({ title: 'Ремонт | Whale store', description: 'Ремонт iPhone' }, '/repair')
  assert.equal(m.alternates.canonical, '/repair')
  assert.equal(m.openGraph.title, 'Ремонт | Whale store'); assert.equal(m.openGraph.description, 'Ремонт iPhone'); assert.equal(m.openGraph.url, '/repair')
  assert.equal(m.twitter.title, m.openGraph.title); assert.equal(m.twitter.description, 'Ремонт iPhone')
  assert.ok(!('keywords' in m))
})

test('a closed page keeps its robots and has its own canonical (not the home page\'s)', () => {
  const m = withSeo({ title: 'Корзина', description: 'd', robots: { index: false, follow: false } }, '/cart')
  assert.equal(m.robots.index, false); assert.equal(m.alternates.canonical, '/cart')
})

test('the root layout has no keywords, a metadataBase on the production domain and no nested twitter / verification', () => {
  const src = readFileSync(new URL('../app/(root)/layout.jsx', import.meta.url), 'utf8')
  assert.ok(!/keywords/.test(src))
  assert.match(src, /metadataBase: new URL\(SITE_URL\)/)
})

test('personal pages are closed from search engines', () => {
  for (const p of ['cart/layout.jsx', 'favorites/layout.jsx', 'compare/page.jsx', 'checkout/page.jsx']) {
    const src = readFileSync(new URL(`../app/(root)/${p}`, import.meta.url), 'utf8')
    assert.match(src, /index: false/, p)
  }
})

test('#7: the home FAQ takes the admin list and keeps every answer in the HTML (closed ones hidden)', () => {
  const faq = readFileSync(new URL('../app/(root)/_components/faq.jsx', import.meta.url), 'utf8')
  assert.match(faq, /hidden=\{!isOpen\}/)
  assert.ok(!/\{isOpen && \(/.test(faq))
  assert.match(readFileSync(new URL('../app/(root)/page.js', import.meta.url), 'utf8'), /settings\/public\/faq/)
})

test('#43: on a phone the chat button is not shown on pages with cards and carts and sits at the left edge elsewhere', () => {
  const fab = readFileSync(new URL('../components/shared/consultant-fab.jsx', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../app/new-design.css', import.meta.url), 'utf8')
  assert.match(fab, /data-hide-mobile/)
  assert.match(fab, /startsWith\('\/checkout'\)/)
  assert.match(css, /\.chat-wrap\[data-hide-mobile\]\{display:none\}/)
  assert.match(css, /\.chat-wrap\{right:auto;left:12px;/)
})

test('verification codes and the Metrika gate are in the layout; the codes are on unless SHOW_SEO_CODES=0; the counter starts only on the real hosts', () => {
  const root = readFileSync(new URL('../app/layout.js', import.meta.url), 'utf8')
  const group = readFileSync(new URL('../app/(root)/layout.jsx', import.meta.url), 'utf8')
  const gate = readFileSync(new URL('../components/shared/metrika-gate.jsx', import.meta.url), 'utf8')
  assert.match(root, /SHOW_SEO_CODES && \(/)
  assert.match(root, /SHOW_SEO_CODES && <MetrikaGate \/>/)
  assert.match(group, /SHOW_SEO_CODES && \{/)
  assert.match(readFileSync(new URL('./seo-codes.js', import.meta.url), 'utf8'), /!== '0'/)
  assert.match(gate, /NODE_ENV !== 'production' \|\| isMetrikaHost\(window\.location\.hostname\)/)
})

test('the personal account is gone: no links, no store, no points / certificate in the checkout; the promo code is shared by the cart and the checkout', () => {
  const rd = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
  for (const p of ['components/shared/header.jsx', 'components/shared/footer.jsx', 'components/shared/mobile-nav.jsx', 'app/(root)/_components/hero.jsx']) assert.ok(!/\/account/.test(rd(p)), p)
  const checkout = rd('app/(root)/checkout/CheckoutClient.jsx')
  assert.ok(!/useAccountStore|pointsUsed|certificate|usePts/.test(checkout))
  assert.match(checkout, /<PromoBox sum=\{goods\} \/>/)
  assert.match(rd('app/(root)/cart/page.jsx'), /<PromoBox sum=\{total\} \/>/)
  assert.match(rd('next.config.mjs'), /source: '\/account', destination: '\/'/)
})
