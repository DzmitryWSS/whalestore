// run: node --test lib/product-select.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickInitial } from './product-select.js'
import { staticAccessory, toAccList } from './accessories-data.js'

// ready-made accessories come from the API (table StaticAccessory); a small fixture of the same rows
const row = (slug, title, sub, price, fits, o = {}) => ({ slug, title, sub, price, fits, brand: 'Apple', colorName: 'Белый', colorHex: '#F2F2F0', ...o })
const STATIC_ACC = toAccList([
  ...['iphone-17-pro-max', 'iphone-17'].flatMap(k => [row(`acc-case-${k}`, 'Чехол', 'case', 1990, [k]), row(`acc-glass-${k}`, 'Защитное стекло', 'glass', 990, [k])]),
  row('acc-apple-20w', 'Apple 20W USB-C Power Adapter', 'charger', 2490, ['iphone-17']),
  row('acc-usbc-cable', 'Кабель USB-C', 'cable', 1290, ['iphone-17']),
  row('acc-magsafe', 'MagSafe', 'magsafe', 4490, ['iphone-17']),
  row('acc-airtag', 'AirTag', 'tracker', 3490, ['iphone-17']),
])

const color = (id, name) => ({ id, name })
const img = (p) => [{ path: p }]
const v = (id, o) => ({ id, price: 0, isAvailable: true, simTypes: [], images: [], color: color(1, 'Black'), ...o })
// the shape of iPhone 17 Pro Max in the catalog: the price lives on the SIM rows
const phone = {
  categoryId: 1,
  variants: [
    v('a', { color: color(1, 'Silver'), images: img('image/silver.png'), simTypes: [{ id: 's1', price: 106690 }, { id: 's2', price: 115690 }] }),
    v('b', { color: color(2, 'Orange'), images: img('image/orange.png'), simTypes: [{ id: 's3', price: 102390 }, { id: 's4', price: 109690 }] }),
  ],
}

test('the page opens with the cheapest variant in stock: its colour, memory, SIM row and photos (so the server HTML has them too)', () => {
  const i = pickInitial(phone)
  assert.equal(i.memory.id, 'b')
  assert.equal(i.color.name, 'Orange')
  assert.equal(i.sim.id, 's3')
  assert.deepEqual(i.images, img('image/orange.png'))
})

test('nothing in stock: the cheapest priced variant is chosen (shown as «Под заказ»), never an empty page', () => {
  const p = { categoryId: 1, variants: phone.variants.map((x) => ({ ...x, isAvailable: false })) }
  const i = pickInitial(p)
  assert.equal(i.memory.id, 'b')
  assert.equal(i.memory.isAvailable, false)
  assert.equal(i.sim.id, 's3')
})

test('no price anywhere: the first variant is shown (colour and photos), without a SIM row', () => {
  const p = { categoryId: 1, variants: [v('x', { color: color(5, 'Blue'), images: img('image/blue.png') })] }
  const i = pickInitial(p)
  assert.equal(i.memory.id, 'x'); assert.equal(i.color.name, 'Blue'); assert.equal(i.sim, null); assert.equal(i.images.length, 1)
})

test('no variants at all', () => {
  assert.deepEqual(pickInitial({ variants: [] }), { color: null, memory: null, sim: null, images: [] })
  assert.deepEqual(pickInitial(null), { color: null, memory: null, sim: null, images: [] })
})

test('a static accessory has its own product page data', () => {
  assert.ok(STATIC_ACC.length > 5)
  for (const a of STATIC_ACC) {
    assert.equal(staticAccessory(a.slug, STATIC_ACC), a)
    assert.equal(staticAccessory(a.slug + '?variant=1', STATIC_ACC), a)
    const i = pickInitial(a)
    assert.ok(i.memory && i.color, a.slug)           // variant and colour exist: «В корзину» works on the page
  }
  assert.equal(staticAccessory('iphone-17-pro-max', STATIC_ACC), null)
  assert.equal(staticAccessory(undefined, STATIC_ACC), null)
})

test('#44: a phone is offered 20 W and MagSafe, not 67/140 W laptop adapters or the Apple Pencil; a laptop keeps its adapters', async () => {
  const { accessoriesFor, wattOf } = await import('./accessories-data.js')
  const api = [
    { id: 1, title: 'Apple 140W USB-C Power Adapter' }, { id: 2, title: 'Apple 67w USB-C Power Adapter ' },
    { id: 3, title: 'Адаптер питания Apple USB-C 20ВТ' }, { id: 4, title: 'Стилус Apple Pencil 2-го поколения' },
    { id: 5, title: 'Беспроводная метка Apple AirTag (4pack)' },
  ]
  assert.equal(wattOf('Apple 140W USB-C'), 140); assert.equal(wattOf('Адаптер 20ВТ'), 20); assert.equal(wattOf('Кабель'), null)
  const ids = accessoriesFor({ title: 'Apple iPhone 17 Pro Max 256GB', categoryId: 1 }, api, STATIC_ACC).map(a => a.id)
  assert.ok(!ids.includes(1) && !ids.includes(2) && !ids.includes(4))
  assert.ok(ids.includes(3) && ids.includes(5))
  const mac = accessoriesFor({ title: 'Apple MacBook Pro 14', categoryId: 3 }, api, STATIC_ACC).map(a => a.id)
  assert.ok(mac.includes(1) && mac.includes(2))
})

test('#16: the ready-made 20 W adapter is not shown next to the real 20 W adapter; other static items stay', async () => {
  const { staticWithout } = await import('./accessories-data.js')
  const real = [{ id: 102, title: 'Адаптер питания Apple USB-C 20ВТ' }]
  assert.ok(!staticWithout(real, STATIC_ACC).some(a => a.slug === 'acc-apple-20w'))
  assert.equal(staticWithout(real, STATIC_ACC).length, STATIC_ACC.length - 1)
  assert.equal(staticWithout([], STATIC_ACC).length, STATIC_ACC.length)                       // no real one → the ready-made one is kept
  assert.equal(staticWithout([{ title: 'Apple 140W USB-C Power Adapter' }], STATIC_ACC).length, STATIC_ACC.length)
})

test('a link / card that names a variant opens the page with exactly that colour, memory and SIM row (any category); an unknown id falls back to the cheapest', () => {
  const p = {
    categoryId: 1,
    variants: [
      v('a', { color: color(1, 'Silver'), memory: { id: 'm256' }, images: img('s.png'), simTypes: [{ simTypeId: 'e', price: 106690 }, { simTypeId: 'd', price: 115690 }] }),
      v('b', { color: color(2, 'Orange'), memory: { id: 'm512' }, images: img('o.png'), simTypes: [{ simTypeId: 'e', price: 130000 }, { simTypeId: 'd', price: 138000 }] }),
    ],
  }
  const i = pickInitial(p, { variantId: 'b' })
  assert.equal(i.memory.id, 'b'); assert.equal(i.color.name, 'Orange'); assert.equal(i.sim.simTypeId, 'e'); assert.equal(i.images[0].path, 'o.png') // cheapest SIM of that variant
  assert.equal(pickInitial(p, { variantId: 'b', simId: 'd' }).sim.simTypeId, 'd')
  assert.equal(pickInitial(p, { variantId: 'nope' }).memory.id, 'a')   // unknown → the usual cheapest
  const watch = { categoryId: 6, variants: [v('w1', { price: 30000, diagonal: '41 mm' }), v('w2', { price: 34000, diagonal: '45 mm' })] }
  assert.equal(pickInitial(watch, { variantId: 'w2' }).memory.diagonal, '45 mm') // watches: variants differ by size, no SIM rows
})
