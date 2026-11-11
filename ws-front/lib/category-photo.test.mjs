// run: node --test lib/category-photo.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { burgundyIphone18Pro } from './category-photo.js'

const v = (color, path) => ({ color: { name: color }, images: [{ path }] })
test('takes the Burgundy iPhone 18 Pro photo, not Pro Max, not another colour, not used', () => {
  const list = [
    { title: 'Apple iPhone 18 Pro Max', variants: [v('Бордовый (Burgundy)', 'image/max.png')] },
    { title: 'Б/У iPhone 18 Pro', isBt: true, variants: [v('Бордовый (Burgundy)', 'image/used.png')] },
    { title: 'Apple iPhone 18 Pro', variants: [v('Серебристый (Silver)', 'image/silver.png'), v('Бордовый (Burgundy)', 'image/burgundy.png')] },
  ]
  assert.deepEqual(burgundyIphone18Pro(list), { path: 'image/burgundy.png', title: 'Apple iPhone 18 Pro' })
})
test('no Burgundy 18 Pro → null (the tile then keeps its usual photo)', () => {
  assert.equal(burgundyIphone18Pro([{ title: 'Apple iPhone 18 Pro', variants: [v('Black', 'a.png')] }]), null)
  assert.equal(burgundyIphone18Pro(undefined), null)
})

import { accessoryPhoto } from './category-photo.js'
const acc = (title, path, o = {}) => ({ title, ...o, variants: [{ images: [{ path }] }] })
test('the accessories tile takes a case photo first, then any accessory; used and non-png are skipped', () => {
  const list = [acc('Apple 20W Power Adapter', 'adapter.png'), acc('Б/У чехол', 'used.png', { isBt: true }), acc('Pitaka Ultra-Slim Case для iPhone 17 Pro', 'case.png')]
  assert.deepEqual(accessoryPhoto(list), { path: 'case.png', title: 'Pitaka Ultra-Slim Case для iPhone 17 Pro' })
  assert.deepEqual(accessoryPhoto([acc('Adapter', 'a.jpg'), acc('AirTag', 'tag.webp')]), { path: 'tag.webp', title: 'AirTag' })
  assert.equal(accessoryPhoto([]), null)
})

import { heroPhoto } from './category-photo.js'
test('the hero shows the Burgundy variant of the featured product, else its first clean photo, else nothing', () => {
  const p = { title: 'Apple iPhone 18 Pro Max', variants: [v('Black', 'black.png'), v('Бордовый (Burgundy)', 'burgundy.png')] }
  assert.deepEqual(heroPhoto(p), { path: 'burgundy.png', title: 'Apple iPhone 18 Pro Max' })
  assert.equal(heroPhoto({ title: 'MacBook Neo', variants: [v('Silver', 'silver.webp')] }).path, 'silver.webp')
  assert.equal(heroPhoto({ title: 'X', variants: [v('Black', 'a.jpg')] }), null)
  assert.equal(heroPhoto(null), null)
})
