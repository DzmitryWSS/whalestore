import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dolyamiCheckoutHref, quickOrderLine } from './dolyami-checkout.js'

const esim = { id: 'row-esim', simTypeId: 2, price: 52000 }
const variant = { id: 'silver-256', isAvailable: true, price: 0, simTypes: [esim] }
const product = { id: 21, slug: 'iphone?variant=old&sim=1', variants: [variant] }

test('the link carries the product, the variant and the priced SIM row', () => {
  const url = new URL(dolyamiCheckoutHref(product, variant, esim), 'https://whalestore.ru')
  assert.equal(url.pathname, '/checkout')
  assert.deepEqual(Object.fromEntries(url.searchParams), { pay: 'dolyami', product: 'iphone', variant: 'silver-256', sim: 'row-esim' })
  const line = quickOrderLine(product, url.searchParams.get('variant'), url.searchParams.get('sim'))
  assert.equal(line.count, 1)
  assert.equal(line.selectedVariant, variant)
  assert.equal(line.selectedSimtype, esim)
})

test('an accessory without SIM rows', () => {
  const acc = { id: 'acc-x', slug: 'acc-x', variants: [{ id: 'acc-x-v', isAvailable: true, price: 990, simTypes: [] }] }
  assert.equal(dolyamiCheckoutHref(acc, acc.variants[0]), '/checkout?pay=dolyami&product=acc-x&variant=acc-x-v')
  assert.equal(quickOrderLine(acc, 'acc-x-v', undefined).selectedSimtype, null)
})

test('no link and no line for an out-of-stock, unpriced or unknown variant / SIM', () => {
  assert.equal(quickOrderLine(product, variant.id, 'other-sim'), null)
  assert.equal(quickOrderLine(product, 'wrong-variant', esim.id), null)
  assert.equal(quickOrderLine(product, variant.id, null), null) // the variant has no own price, only the SIM row
  assert.equal(quickOrderLine({ ...product, isAvailable: false }, variant.id, esim.id), null)
  const off = { ...variant, isAvailable: false }
  assert.equal(dolyamiCheckoutHref(product, off, esim), null)
  assert.equal(dolyamiCheckoutHref(null, variant, esim), null)
})
