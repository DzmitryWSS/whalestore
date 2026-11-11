// run: node --test lib/pricing.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { markupPrice, payPrice, halvaMonthly, orderTotal, cheapestOffer, formatRub } from './pricing.js'

test('example from /delivery: 10 000 ₽', () => {
  assert.equal(payPrice(10000, 'cash'), 10000)
  assert.equal(payPrice(10000, 'qr'), 11200)
  assert.equal(payPrice(10000, 'card'), 11500)
  assert.equal(payPrice(10000, 'halva'), 11500)
  assert.equal(halvaMonthly(10000), 320)
})

test('iPhone 18 Pro Max 128 590 ₽: banner and card show the same payment', () => {
  assert.equal(payPrice(128590, 'card'), 147890 - 10) // 147 878,5 -> 147 880
  assert.equal(halvaMonthly(128590), 4108)
})

test('rounding goes up to 10 and not twice', () => {
  assert.equal(markupPrice(1001, 15), 1160) // 1151,15
  assert.equal(markupPrice(0, 15), 0)
  assert.equal(markupPrice(-5, 15), 0)
  assert.equal(markupPrice('abc', 15), 0)
  const once = payPrice(10000, 'card')
  assert.notEqual(payPrice(once, 'card'), once) // guard: passing a marked-up price again changes it
})

test('order total follows the payment method', () => {
  assert.equal(orderTotal({ cash: 100000, pay: 'cash' }).total, 100000)
  assert.equal(orderTotal({ cash: 100000, pay: 'card' }).total, 115000)
  assert.equal(orderTotal({ cash: 100000, pay: 'qr', services: 500, discount: 1000 }).total, 111500)
  assert.equal(orderTotal({ cash: 100, pay: 'cash', discount: 999 }).total, 0)
})

test('cheapestOffer: in stock first, then on order, null without a price', () => {
  const v = (price, isAvailable, sims = []) => ({ price, isAvailable, simTypes: sims.map(p => ({ price: p })) })
  const p = { categoryId: 1, variants: [v(111590, true), v(0, true, [102390, 105000]), v(90000, false)] }
  assert.equal(cheapestOffer(p).price, 102390)
  assert.equal(cheapestOffer(p).available, true)
  const onOrder = { categoryId: 1, variants: [v(90000, false), v(95000, false)] }
  assert.deepEqual([cheapestOffer(onOrder).price, cheapestOffer(onOrder).available], [90000, false])
  assert.equal(cheapestOffer({ categoryId: 1, variants: [v(0, true), v(100, true)] }), null) // 100 is a placeholder for phones
  assert.equal(cheapestOffer({ categoryId: 4, variants: [v(100, true)] }).price, 100)
  assert.equal(cheapestOffer({ variants: [] }), null)
})

test('formatRub', () => {
  assert.match(formatRub(11200), /^11\s200 ₽$/)
})

test('server price table of static accessories matches lib/accessories-data.js', async () => {
  const { readFileSync } = await import('node:fs')
  const { STATIC_ACC } = await import('./accessories-data.js')
  const ts = readFileSync(new URL('../../ws-b/src/lead/static-accessories.ts', import.meta.url), 'utf8')
  const server = Object.fromEntries([...ts.matchAll(/'(acc-[^']+)':\s*(\d+),/g)].map(m => [m[1], Number(m[2])]))
  const site = Object.fromEntries(STATIC_ACC.map(a => [a.variants[0].id, a.variants[0].price]))
  assert.deepEqual(server, site)
})
