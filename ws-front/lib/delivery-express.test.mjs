// run: node --test lib/delivery-express.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { expressWay } from './delivery-express.js'

// the setting as the API returns it today (courier and express both exist, express is switched off)
const LIVE = [
  { d: 'Бухарестская 94к1, сегодня', k: 'pickup', n: 'Самовывоз', on: true, from: false, price: 0 },
  { d: 'В день заказа', k: 'courier', n: 'Курьер по Санкт-Петербургу', on: true, from: true, price: 690 },
  { d: 'По Санкт-Петербургу', k: 'express', n: 'Экспресс за 2 часа', on: false, from: false, price: 1490 },
  { d: '2–7 дней, по тарифу СДЭК', k: 'russia', n: 'По России — СДЭК', on: true, from: false, price: 0 },
]
const withExpress = (o) => LIVE.map((w) => (w.k === 'express' ? { ...w, ...o } : w))
const nb = (s) => s.replace(/\s/g, ' ') // toLocaleString puts a non-breaking space between thousands

test('switched off (the current admin value): nothing is shown', () => {
  assert.equal(expressWay(LIVE), null)
})

test('switched on: name, description and price come from the admin', () => {
  const w = expressWay(withExpress({ on: true }))
  assert.equal(w.k, 'express')
  assert.equal(w.t, 'Экспресс за 2 часа')
  assert.equal(nb(w.s), 'По Санкт-Петербургу · 1 490 ₽')
  assert.ok(w.d.length >= 1)
})

test('«от» is shown when the admin ticks it, a price of 0 reads «Бесплатно»', () => {
  assert.equal(nb(expressWay(withExpress({ on: true, from: true, price: 1990 })).s), 'По Санкт-Петербургу · от 1 990 ₽')
  assert.equal(expressWay(withExpress({ on: true, price: 0 })).s, 'По Санкт-Петербургу · Бесплатно')
  assert.equal(nb(expressWay(withExpress({ on: true, price: '2500' })).s), 'По Санкт-Петербургу · 2 500 ₽') // the admin stores numbers, a numeric string is read too
})

test('no description: the price stands alone; no name: a neutral title (never a made-up price)', () => {
  const w = expressWay(withExpress({ on: true, d: '  ', n: '' }))
  assert.equal(nb(w.s), '1 490 ₽')
  assert.equal(w.t, 'Экспресс-доставка')
})

test('anything that cannot be trusted hides the block: no setting, API error, no express entry, no or bad price', () => {
  for (const bad of [null, undefined, {}, 'x', 42, [], [null], LIVE.filter((w) => w.k !== 'express'), { k: 'express', on: true, price: 1 }]) assert.equal(expressWay(bad), null, JSON.stringify(bad))
  for (const price of [undefined, null, '', 'abc', -5, NaN, true, {}]) assert.equal(expressWay(withExpress({ on: true, price })), null, String(price))
  for (const on of [false, undefined, null, 'true', 1, 0]) assert.equal(expressWay(withExpress({ on, price: 1490 })), null, String(on)) // only a real `true` switches it on
})

test('the page no longer carries a placeholder or a price of its own', () => {
  const main = readFileSync(new URL('../app/(root)/delivery/main.jsx', import.meta.url), 'utf8')
  assert.ok(!main.includes('[стоимость]'))
  assert.ok(!/Экспресс/.test(main), 'express text must come from the admin setting')
  assert.match(main, /express \? \[WAYS\[0\], express/)
  const page = readFileSync(new URL('../app/(root)/delivery/page.jsx', import.meta.url), 'utf8')
  assert.match(page, /settings\/public\/delivery/)
  assert.match(page, /revalidate = 60/)
})
