import { formatRub } from './pricing.js'

// Express delivery on /delivery comes from the admin («Доставка» → «Экспресс …»: name, description, price, «от», switch).
// Nothing is made up: a way that is switched off, missing, or has no valid price is not shown at all.
const text = (v) => String(v ?? '').replace(/\s+/g, ' ').trim()

const DETAILS = ['Для срочных заказов, если товар есть в наличии.', 'Время доставки согласует менеджер после звонка.']

/**
 * @param {unknown} settings the public `delivery` setting: [{ k, n, d, on, from, price }, …]
 * @returns {{ k: 'express', t: string, s: string, d: string[] } | null} the accordion item, or null when express delivery must not be shown
 */
export const expressWay = (settings) => {
  if (!Array.isArray(settings)) return null
  const x = settings.find((w) => w && w.k === 'express')
  if (!x || x.on !== true) return null
  const raw = x.price
  if (raw === null || raw === undefined || raw === '' || typeof raw === 'boolean') return null
  const price = Number(raw)
  if (!Number.isFinite(price) || price < 0) return null
  const cost = price === 0 ? 'Бесплатно' : x.from ? `от ${formatRub(price)}` : formatRub(price)
  return { k: 'express', t: text(x.n) || 'Экспресс-доставка', s: [text(x.d), cost].filter(Boolean).join(' · '), d: DETAILS }
}
