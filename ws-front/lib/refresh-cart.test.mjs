// run: node --test lib/refresh-cart.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { applyFresh, freshPrice } from './refresh-cart.js'

const product = { id: 1, slug: 'iphone-x?v=1', title: 'iPhone X' }
const line = (price, simPrice = price) => ({ product, count: 2, selectedVariant: { id: 'v1', price: 0, isAvailable: true }, selectedSimtype: { id: 's1', price: simPrice } })
const fresh = (o = {}) => ({ 'iphone-x': { variants: [{ id: 'v1', price: 0, isAvailable: true, simTypes: [{ id: 's1', price: 110000 }, { id: 's2', price: 0 }], ...o }] } })

test('a stale price is replaced by the current one, the count and the rest of the line stay', () => {
  const r = applyFresh([line(100000)], fresh())
  assert.equal(r.lines[0].selectedSimtype.price, 110000)
  assert.equal(r.lines[0].count, 2)
  assert.deepEqual(r.changes, [{ title: 'iPhone X', from: 100000, to: 110000 }])
  assert.deepEqual(r.problems, [])
})

test('a price that went down is also taken', () => {
  const r = applyFresh([line(120000)], fresh())
  assert.deepEqual(r.changes.map(c => [c.from, c.to]), [[120000, 110000]])
})

test('an up-to-date line is returned untouched (same object)', () => {
  const l = line(110000)
  const r = applyFresh([l], fresh())
  assert.equal(r.lines[0], l)
  assert.equal(r.changes.length, 0)
})

test('gone / unpriced / unavailable variants are reported and kept, never repriced to 0', () => {
  const l = line(100000)
  assert.deepEqual(applyFresh([l], { 'iphone-x': { variants: [] } }).problems, [{ title: 'iPhone X', reason: 'gone' }])
  assert.deepEqual(applyFresh([{ ...l, selectedSimtype: { id: 's2', price: 5 } }], fresh()).problems[0].reason, 'unavailable') // SIM row without a price and no variant price
  assert.deepEqual(applyFresh([l], fresh({ isAvailable: false })).problems[0].reason, 'unavailable')
  assert.equal(applyFresh([l], fresh({ isAvailable: false })).lines[0], l)
})

test('a SIM row without its own price falls back to the variant price (as the server does)', () => {
  assert.equal(freshPrice({ price: 90000, simTypes: [{ id: 's', price: 0 }] }, 's'), 90000)
  assert.equal(freshPrice({ price: 90000, simTypes: [] }, null), 90000)
  assert.equal(freshPrice({ price: 0, simTypes: [{ id: 's', price: 0 }] }, 's'), 0)
})

test('static accessories and products that could not be loaded are left alone', () => {
  const acc = { product: { id: 'acc-1', slug: 'acc-1', _static: true, title: 'Glass' }, count: 1, selectedVariant: { id: 'acc-1-v', price: 990 } }
  const r = applyFresh([acc, line(100000)], {}) // nothing loaded
  assert.equal(r.lines[0], acc); assert.equal(r.changes.length, 0); assert.equal(r.problems.length, 0)
})

test('a ready-made accessory is re-priced from the admin list; one switched off there is «gone»', () => {
  const acc = { product: { id: 'acc-1', slug: 'acc-1', _static: true, title: 'Glass' }, count: 1, selectedVariant: { id: 'acc-1-v', price: 990 } }
  const up = applyFresh([acc], { 'acc-1': { variants: [{ id: 'acc-1-v', price: 1190, isAvailable: true, simTypes: [] }] } })
  assert.deepEqual(up.changes, [{ title: 'Glass', from: 990, to: 1190 }])
  assert.equal(up.lines[0].selectedVariant.price, 1190)
  const gone = applyFresh([acc], { 'acc-1': { variants: [] } })
  assert.deepEqual(gone.problems, [{ title: 'Glass', reason: 'gone' }])
})
