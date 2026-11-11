// run: node --test lib/sections.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { sortCategories, visibleCategories, inSubgroup, sectionBySlug, catHref } from './sections.js'

const subs = [
  { id: 1, slug: 'chekhly', keywords: 'чехол, case' },
  { id: 2, slug: 'stekla', keywords: 'стекл, glass' },
]

test('sections keep the built-in order until the owner sets one, then follow the owner', () => {
  const cats = [{ id: 7, slug: 'aksessuary' }, { id: 1, slug: 'smartfony' }, { id: 3, slug: 'noutbuki' }]
  assert.deepEqual(sortCategories(cats).map(c => c.slug), ['smartfony', 'noutbuki', 'aksessuary'])
  const set = [{ id: 7, slug: 'aksessuary', order: 0 }, { id: 1, slug: 'smartfony', order: 2 }, { id: 3, slug: 'noutbuki', order: 1 }]
  assert.deepEqual(sortCategories(set).map(c => c.slug), ['aksessuary', 'noutbuki', 'smartfony'])
})

test('a hidden section is left out of the lists and cannot be opened', () => {
  const cats = [{ id: 1, slug: 'smartfony', hidden: true }, { id: 2, slug: 'noutbuki' }]
  assert.deepEqual(visibleCategories(cats).map(c => c.slug), ['noutbuki'])
  assert.equal(sectionBySlug(cats, 'smartfony'), null)
  assert.equal(sectionBySlug(cats, 'noutbuki').id, 2)
})

test('a product belongs to a tab by its subgroup id; without one the auto-pick words decide', () => {
  assert.equal(inSubgroup({ title: 'Что угодно', subgroupId: 2 }, subs[1], subs), true)
  assert.equal(inSubgroup({ title: 'Чехол Clear Case', subgroupId: 2 }, subs[0], subs), false) // the id wins over the words
  assert.equal(inSubgroup({ title: 'Чехол Clear Case' }, subs[0], subs), true)
  assert.equal(inSubgroup({ title: 'Защитное стекло' }, subs[0], subs), false)
  assert.equal(inSubgroup({ title: 'Защитное стекло' }, null, subs), true) // «Все»
})

test('accessories live on their own page', () => {
  assert.equal(catHref('aksessuary'), '/accessories')
  assert.equal(catHref('noutbuki'), '/catalog/noutbuki')
})
