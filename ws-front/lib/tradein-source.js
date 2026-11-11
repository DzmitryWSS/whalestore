// Trade-in amounts. Two sources with the same content in different shapes:
//  · the admin («Сервис» → «Трейд-ин», public setting `tradein`): { iphone: { n: 'iPhone', m: [{ n: 'iPhone 17', v: { '256': 84000, '512': 89000 } }] }, mac: …, ipad: …, watch: … }
//  · the calculator on /trade-in (and /api/trade-in/data): [{ id, title, brands: [{ id, title, models: [{ id, title, prices: { '256': 84000 } }] }] }]
// Until the admin saves its own amounts, the calculator keeps using the Google Sheet (see app/api/trade-in/data/route.js).

// admin key ↔ id of the calculator's tab
const SITE_ID = { iphone: 'iphone', ipad: 'ipad', mac: 'macbook', watch: 'watch' }
const SITE_TITLE = { iphone: 'Смартфоны', ipad: 'Планшеты', mac: 'Ноутбуки', watch: 'Часы' }
const ADMIN_KEY = Object.fromEntries(Object.entries(SITE_ID).map(([a, s]) => [s, a]))
const ADMIN_NAME = { iphone: 'iPhone', ipad: 'iPad', mac: 'Mac', watch: 'Watch' }

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x)

/** the admin setting has at least one model with at least one amount */
export const hasTradein = (setting) => isObj(setting) && Object.values(setting).some((c) => isObj(c) && Array.isArray(c.m) && c.m.some((r) => r && isObj(r.v) && Object.keys(r.v).length))

/** admin setting → the calculator's list */
export const toCalculator = (setting) => Object.keys(setting).filter((k) => isObj(setting[k]) && Array.isArray(setting[k].m)).map((k) => {
  const models = setting[k].m
    .filter((r) => r && String(r.n || '').trim() && isObj(r.v))
    .map((r) => ({ id: String(r.n).trim(), title: String(r.n).trim(), prices: Object.fromEntries(Object.entries(r.v).filter(([, p]) => Number(p) > 0).map(([m, p]) => [m, Number(p)])) }))
    .filter((m) => Object.keys(m.prices).length)
  return { id: SITE_ID[k] || k, title: SITE_TITLE[k] || setting[k].n || k, brands: [{ id: 'apple', title: 'Apple', models }] }
}).filter((c) => c.brands[0].models.length)

/** the calculator's list (the Google Sheet) → admin setting; used as the starting content of the admin page */
export const fromCalculator = (list) => {
  const out = {}
  ;(Array.isArray(list) ? list : []).forEach((c) => {
    const k = ADMIN_KEY[c.id] || c.id
    const m = (c.brands || []).flatMap((b) => b.models || []).map((x) => ({ n: x.title || x.id, v: { ...(x.prices || {}) } }))
    if (m.length) out[k] = { n: ADMIN_NAME[k] || c.title || k, m }
  })
  return out
}
