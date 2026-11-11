// run: node --test lib/home-carousel.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { toSlide, pickCarouselProducts, carouselEnabled } from './home-carousel.js'

const product = (o = {}) => ({
  id: 1, title: 'Apple iPhone 18 Pro Max', slug: 'iphone-18-pro-max', categoryId: 1, isAvailable: true,
  variants: [{ id: 'v', price: 100000, isAvailable: true, color: { name: 'Burgundy' }, images: [{ path: 'image/a.png' }], simTypes: [] }],
  ...o,
})

test('a slide carries the catalog price and the Halva payment', () => {
  const s = toSlide(product())
  assert.equal(s.slug, 'iphone-18-pro-max')
  assert.equal(s.price, 100000)
  assert.ok(s.monthly > 0)
  assert.equal(s.photo, 'image/a.png')
})

test('the slide shows one variant: the Burgundy one, with its price and a link to exactly that variant', () => {
  const p = product({ variants: [
    { id: 'cheap', price: 90000, isAvailable: true, color: { name: 'Silver' }, images: [{ path: 'image/s.png' }], simTypes: [] },
    { id: 'burg', price: 120000, isAvailable: true, color: { name: 'Burgundy' }, images: [{ path: 'image/b.png' }], simTypes: [] },
  ] })
  const s = toSlide(p)
  assert.equal(s.price, 120000)
  assert.equal(s.photo, 'image/b.png')
  assert.equal(s.href, '/product/iphone-18-pro-max?variant=burg')
  // no Burgundy in stock -> the cheapest variant, and its own photo
  const q = toSlide(product({ variants: [{ id: 'c', price: 90000, isAvailable: true, color: { name: 'Silver' }, images: [{ path: 'image/s.png' }], simTypes: [] }, { id: 'b', price: 120000, isAvailable: false, color: { name: 'Burgundy' }, images: [{ path: 'image/b.png' }], simTypes: [] }] }))
  assert.equal(q.price, 90000)
  assert.equal(q.href, '/product/iphone-18-pro-max?variant=c')
})

test('a product that is off, out of stock or without a photo is not shown', () => {
  assert.equal(toSlide(product({ isAvailable: false })), null)
  assert.equal(toSlide(product({ variants: [{ id: 'v', price: 100000, isAvailable: false, images: [{ path: 'a.png' }] }] })), null)
  assert.equal(toSlide(product({ variants: [{ id: 'v', price: 100000, isAvailable: true, images: [] }] })), null)
  assert.equal(toSlide(null), null)
})

test('the owner’s list wins; with an empty list the announced lineup is taken from the catalog', () => {
  const pool = [product({ id: 1 }), product({ id: 2, title: 'Apple iPhone 18 Pro', slug: 'iphone-18-pro' }), product({ id: 3, title: 'Foo Duo', slug: 'duo' })]
  assert.deepEqual(pickCarouselProducts({ items: [{ slug: 'duo' }] }, { duo: pool[2] }, pool).map(p => p.id), [3])
  assert.deepEqual(pickCarouselProducts({ items: [] }, {}, pool).map(p => p.id), [1, 2, 3])
  assert.deepEqual(pickCarouselProducts(undefined, {}, [pool[0]]).map(p => p.id), [1])
})

test('the carousel can be switched off in the admin', () => {
  assert.equal(carouselEnabled(undefined), true)
  assert.equal(carouselEnabled({ carousel: { enabled: true } }), true)
  assert.equal(carouselEnabled({ carousel: { enabled: false } }), false)
})
