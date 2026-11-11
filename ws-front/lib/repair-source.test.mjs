// run: node --test lib/repair-source.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { isCompleteRepair, pickRepair, DEVICES } from './repair-source.js'
import { rpSeed } from './repair-data.js'

const dev = () => ({ works: [{ k: 'screen', n: 'Экран', q: 1 }], models: ['A'], prices: { A: { screen: 9000 } } })
const full = () => ({ dev: Object.fromEntries(DEVICES.map((k) => [k, dev()])), set: { war: '90 дней', diag: 'Бесплатно', copyPct: 55, note: 'n' } })

test('the fallback table has the same shape the admin setting has', () => {
  assert.equal(isCompleteRepair(rpSeed()), true)
})

test('a complete admin setting is used as it is (all five tabs, every price from the admin)', () => {
  const r = pickRepair(full(), rpSeed())
  assert.equal(r.source, 'admin')
  assert.equal(r.data.dev.mac.prices.A.screen, 9000)
  assert.deepEqual(Object.keys(r.data.dev), DEVICES)
})

test('anything incomplete falls back instead of showing a half-empty price list', () => {
  const seed = rpSeed()
  const cases = []
  for (const k of DEVICES) { const d = full(); delete d.dev[k]; cases.push(d) }                    // a missing tab
  for (const k of DEVICES) { const d = full(); d.dev[k].works = []; cases.push(d) }                // a tab without works
  { const d = full(); d.dev.ipad.models = ['B']; cases.push(d) }                                    // a model without a price row
  { const d = full(); d.set.copyPct = 0; cases.push(d) }
  { const d = full(); delete d.set; cases.push(d) }
  cases.push(null, undefined, {}, [], 'x', { dev: [], set: {} })
  for (const c of cases) assert.equal(pickRepair(c, seed).source, 'fallback', JSON.stringify(c)?.slice(0, 60))
  assert.equal(pickRepair(null, seed).data, seed)
})

test('the page renders the part type next to the price and both prices in the table', async () => {
  const { readFileSync } = await import('node:fs')
  const src = readFileSync(new URL('../app/(root)/repair/RepairClient.jsx', import.meta.url), 'utf8')
  assert.match(src, /'Аналог: ' : 'Оригинал: '/)
  assert.match(src, /аналог \/ оригинал/)
  const page = readFileSync(new URL('../app/(root)/repair/page.jsx', import.meta.url), 'utf8')
  assert.match(page, /settings\/public\/repair/)
})
