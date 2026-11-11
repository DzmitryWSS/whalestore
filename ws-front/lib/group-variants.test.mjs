import test from 'node:test'
import assert from 'node:assert/strict'
import { groupByProduct, baseSlug } from './group-variants.js'

const item = (id, slug, v, st) => ({ id, title: `P${id}`, slug: `${slug}?variant=${v}${st ? `&sim=${st}` : ''}`, variants: [{ id: v, price: 1, simTypes: st ? [{ id: `x-${v}-${st}`, simTypeId: st }] : [] }] })

test('variants of one product become one card, order of the models is kept, a SIM of the same variant is merged', () => {
  const flat = [item(1, 'a', 'v1', 'esim'), item(2, 'b', 'v9'), item(1, 'a', 'v1', 'both'), item(1, 'a', 'v2', 'esim')]
  const g = groupByProduct(flat)
  assert.deepEqual(g.map((x) => x.id), [1, 2])
  assert.equal(g[0].slug, 'a')
  assert.equal(g[0].isGrouped, true)
  assert.equal(g[0].variants.length, 2)
  assert.equal(g[0].variants[0].simTypes.length, 2)
  assert.equal(g[0].variantsCount, 3)
  assert.equal(g[1].variantsCount, 1)
  assert.equal(baseSlug('a?variant=1'), 'a')
})
test('empty input', () => assert.deepEqual(groupByProduct(null), []))
