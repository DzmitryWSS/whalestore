import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeSvc, mergeDlv, dlvCost, svcDefaults, dlvDefaults } from './site-services.js'
import { hasTradein, toCalculator, fromCalculator } from './tradein-source.js'
import { SVC, DLV } from './services-data.js'

test('services and delivery of the admin drive the site, the built-in ones are the fallback; trade-in setting ↔ calculator shape', () => {
  assert.equal(mergeSvc([]), SVC); assert.equal(mergeSvc(null), SVC)
  const s = svcDefaults(); s[1].on = false; s[2].p = 1500; s[0].pct = 20; s.push({ k: 'new', n: 'Новая', d: 'x', p: 0, on: true })
  const m = mergeSvc(s); assert.equal(m.find(x => x.k === 'data'), undefined); assert.equal(m.find(x => x.k === 'bank').p, 1500); assert.equal(m.find(x => x.k === 'xwar').pct, 20); assert.ok(m.find(x => x.k === 'new')); assert.ok(m.find(x => x.k === 'bank').ic)
  const d = dlvDefaults(); assert.equal(dlvCost(mergeDlv(d).courier), 'от 690 ₽'); d[0].from = false; d[0].price = 800; assert.equal(dlvCost(mergeDlv(d).courier), '800 ₽')
  d[1].on = false; assert.ok(mergeDlv(d).pickup, 'pickup stays'); d.push({ k: 'express', n: 'Экспресс', d: '', price: 1, on: true }); assert.equal(mergeDlv(d).express, undefined)
  assert.equal(dlvCost(mergeDlv(dlvDefaults()).russia), 'по тарифу СДЭК'); assert.equal(dlvCost(mergeDlv(dlvDefaults()).pickup), 'Бесплатно')
  const sheet = [{ id: 'iphone', title: 'Смартфоны', brands: [{ models: [{ id: 'iPhone 17', title: 'iPhone 17', prices: { 256: 70000, 512: 75000 } }] }] }, { id: 'macbook', title: 'Ноутбуки', brands: [{ models: [{ id: 'MacBook Air', title: 'MacBook Air', prices: { 256: 50000 } }] }] }]
  const a = fromCalculator(sheet); assert.ok(a.iphone && a.mac); assert.ok(hasTradein(a)); assert.equal(hasTradein({}), false)
  const back = toCalculator(a); assert.deepEqual(back.map(c => c.id), ['iphone', 'macbook']); assert.equal(back[0].brands[0].models[0].prices['256'], 70000)

})
