// run: node --test lib/campaigns.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { promoCampaigns, untilText } from './campaigns.js'

const now = new Date('2026-10-25T10:00:00Z')
const live = [
  { id: 'a', title: 'Трейд-ин: +3 000 ₽ к оценке', text: 'При покупке iPhone 17 до конца месяца', link: '/trade-in', place: 'PROMO', from: '2026-10-01T00:00:00.000Z', to: '2026-10-31T23:59:59.000Z', on: true },
  { id: 'b', title: 'iPhone 18 Pro уже в Whale Store', text: 'Новинка', link: '/product/iphone-18-pro', place: 'HERO', from: '2026-10-01T00:00:00.000Z', to: '2026-10-31T23:59:59.000Z', on: true },
]

test('«до 31 октября»: the end date as the admin entered it, whatever the visitor\'s time zone', () => {
  assert.equal(untilText('2026-10-31T23:59:59.000Z'), 'до 31 октября')
  assert.equal(untilText('2026-12-01T00:00:00.000Z'), 'до 1 декабря')
  assert.equal(untilText('nonsense'), '')
  assert.equal(untilText(undefined), '')
})

test('the promo page lists the PROMO campaigns that run now, each with its end date; banners (HERO) are not promotions', () => {
  const r = promoCampaigns(live, now)
  assert.equal(r.length, 1)
  assert.deepEqual(r[0], { id: 'a', title: 'Трейд-ин: +3 000 ₽ к оценке', text: 'При покупке iPhone 17 до конца месяца', link: '/trade-in', until: 'до 31 октября' })
})

test('finished, not started, switched-off and nameless ones are dropped', () => {
  const c = (o) => ({ ...live[0], ...o })
  assert.equal(promoCampaigns([c({ to: '2026-10-20T23:59:59.000Z' })], now).length, 0)   // ended
  assert.equal(promoCampaigns([c({ from: '2026-11-01T00:00:00.000Z' })], now).length, 0) // not yet
  assert.equal(promoCampaigns([c({ on: false })], now).length, 0)
  assert.equal(promoCampaigns([c({ title: '  ' })], now).length, 0)
  assert.equal(promoCampaigns([c({ to: null })], now)[0].until, '')                       // open-ended: no «до …» is invented
})

test('bad answers give an empty list', () => {
  for (const x of [null, undefined, {}, 'x', 5]) assert.deepEqual(promoCampaigns(x, now), [])
})

test('the page hides the discount block when there is nothing to show', async () => {
  const { readFileSync } = await import('node:fs')
  const src = readFileSync(new URL('../app/(root)/promo/PromoClient.jsx', import.meta.url), 'utf8')
  assert.ok(!src.includes('Сейчас скидок нет'))
  assert.ok(!src.includes('Загружаем'))
  assert.match(src, /discounted\.length > 0 && \(/)
})
