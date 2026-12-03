// The only place where site prices are calculated.
// Catalog prices are CASH prices. Every other payment method is cash price + markup, rounded UP to ROUND_STEP.
// Pass a cash price in, never a price that already carries a markup (it would be marked up twice).
// The server re-checks orders with the same rules: ws-b/src/lead/order-check.ts — keep both files in sync.

export const ROUND_STEP = 10
export const HALVA_MONTHS = 36
export const DOLYAMI_PARTS = 4
export const DOLYAMI = 'dolyami'

/** @typedef {{ k: string, n: string, m: number, d?: string, on?: boolean, online?: 'always'|'option' }} PayMethod  k — key, n — label, m — markup in % over the cash price, d — description, on — shown to the buyer,
 *  online — paid on the site through T-Bank acquiring: 'always' (only online), 'option' (the buyer may pay online now or on receipt) */
/** @type {PayMethod[]} Defaults. The admin («Цены и оплата», setting `price`) overrides m / d / on and the rounding step. */
export const PAY_METHODS = [
  { k: 'cash', n: 'Наличными', d: 'при получении или в магазине', m: 0, on: true },
  { k: 'qr', n: 'QR-код (СБП)', d: 'перевод по QR через приложение банка', m: 12, on: true, online: 'option' },
  { k: 'card', n: 'Картой', d: 'банковской картой онлайн, при получении или в магазине', m: 15, on: true, online: 'option' },
  { k: 'halva', n: 'Халвой 0-0-36', d: 'рассрочка на 36 месяцев, 0 ₽ взнос', m: 15, on: true }, // price in installments = card price
  { k: 'split', n: 'Яндекс Сплит', d: 'оплата частями · по цене оплаты картой', m: 15, on: true },
  { k: 'dolyami', n: 'Долями', d: '4 платежа раз в 2 недели, онлайн на сайте', m: 15, on: true, online: 'always' },
]

/** Saved admin setting + defaults: every default method is present, saved m / d / on win, unknown keys are ignored. */
export const mergePay = (stored) => {
  const saved = Array.isArray(stored) ? stored : []
  return PAY_METHODS.map(def => {
    const s = saved.find(x => x && x.k === def.k)
    if (!s) return { ...def }
    const m = Number(s.m)
    return { ...def, d: typeof s.d === 'string' ? s.d : def.d, m: def.k === 'cash' ? 0 : (Number.isFinite(m) && m >= 0 ? m : def.m), on: s.on !== false }
  })
}

export const normStep = (v) => ([1, 10, 100].includes(Number(v)) ? Number(v) : ROUND_STEP)

// live config of the site: set from /settings/public/price by usePayConfig (lib/use-pay-config.js)
let payList = mergePay(null)
let step = ROUND_STEP
export const setPayConfig = (setting) => { payList = mergePay(setting?.pay); step = normStep(setting?.round) }
export const payMethods = () => payList

export const payMethod = (key) => payList.find(x => x.k === key) || payList[0]

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** cash price + pct %, rounded up to `step`. Integer-safe: 10 000 ₽ + 12 % is exactly 11 200 ₽ (not 11 210 as with n * 1.12). */
export const markupPrice = (cash, pct, st = step) => {
  const n = num(cash)
  if (!n) return 0
  if (!pct) return n
  return Math.ceil(Number(((n * (100 + pct)) / (100 * st)).toFixed(6))) * st
}

/** price of `cash` when paid with method `key` (cash price for 'cash') */
export const payPrice = (cash, key = 'cash') => markupPrice(cash, payMethod(key).m)

/** Halva monthly payment: (cash price × 1.15, rounded up to 10 ₽) / 36, rounded up to a whole ruble */
export const halvaMonthly = (cash) => {
  const total = payPrice(cash, 'halva')
  return total ? Math.ceil(total / HALVA_MONTHS) : 0
}

/** Долями: one of 4 payments (every 2 weeks) of the Долями price, rounded up to a whole ruble */
export const dolyamiPart = (cash) => {
  const total = payPrice(cash, 'dolyami')
  return total ? Math.ceil(total / DOLYAMI_PARTS) : 0
}

/** Долями from the server's total (POST /lead/dolyami-quote, the markup depends on the category): «29 000 ₽ × 4» */
export const dolyamiTile = (total) => `${formatRub(Math.ceil(num(total) / DOLYAMI_PARTS))} × ${DOLYAMI_PARTS}`

/** what a payment tile shows: installments as «6 450 ₽ × 36» / «58 048 ₽ × 4», the rest — the full price */
export const payTilePrice = (cash, key) => {
  if (key === 'halva') return `${formatRub(halvaMonthly(cash))} × ${HALVA_MONTHS}`
  if (key === 'dolyami') return `${formatRub(dolyamiPart(cash))} × ${DOLYAMI_PARTS}`
  return formatRub(payPrice(cash, key))
}

/** where the method is paid: shown under the method in the checkout */
export const payWhere = (m) => (m?.online === 'always' ? 'онлайн на сайте' : m?.online === 'option' ? 'онлайн или при получении' : '')

/** "12 345 ₽" */
export const formatRub = (n) => `${Math.round(Number(n) || 0).toLocaleString('ru-RU')} ₽`

/**
 * Goods total for the order in the chosen payment method. The markup is applied to the sum once, so the total
 * does not depend on how many lines there are. Services and delivery are not marked up.
 * @returns {{ cash: number, goods: number, discount: number, total: number }}
 */
export const orderTotal = ({ cash, pay = 'cash', services = 0, discount = 0 }) => {
  const goods = payPrice(cash, pay)
  const off = Math.max(0, Math.round(Number(discount) || 0))
  return { cash: num(cash), goods, discount: off, total: Math.max(0, goods + num(services) - off) }
}

// ---- cheapest offer of a product (cards, hero, the comparison teaser) ----
// Prices below MIN_VALID_PRICE are placeholders in smartphones / tablets (categories 1, 2) and are not shown.
const MIN_VALID_PRICE = 500
const MIN_LIMIT_CATEGORIES = [1, 2]

/**
 * Cheapest priced variant that is in stock; if nothing is in stock — the cheapest priced one (flagged available: false,
 * the site shows it as «Под заказ»). null when the product has no real price at all — never 0.
 * The price of a variant is the lowest SIM-type price, otherwise the variant price.
 * @returns {{ price: number, available: boolean, variant: object, sim: object|null } | null}
 */
export const cheapestOffer = (product) => {
  const variants = product?.variants || []
  const limit = MIN_LIMIT_CATEGORIES.includes(product?.categoryId) ? MIN_VALID_PRICE : 0
  const priceOf = (v) => {
    let best = null
    for (const s of (v.simTypes || [])) {
      const p = num(s.price)
      if (p && p >= limit && (best === null || p < best.price)) best = { price: p, sim: s }
    }
    if (best) return best
    const p = num(v.price)
    return p && p >= limit ? { price: p, sim: null } : null
  }
  let pick = null
  for (const available of [true, false]) {
    for (const v of variants) {
      if (!!v?.isAvailable !== available) continue
      const o = priceOf(v)
      if (o && (!pick || o.price < pick.price)) pick = { price: o.price, available, variant: v, sim: o.sim }
    }
    if (pick) return pick
  }
  return null
}
