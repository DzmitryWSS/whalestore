import { SVC, DLV } from './services-data.js'

// «Настроим устройство для вас» и способы получения: списки из админки («Сервис» → «Услуги и гарантия», «Доставка»),
// публичные настройки `svc` и `delivery`. Пока в админке ничего не сохранено (или её не прочитать), сайт показывает встроенные значения
// из services-data.js — те же, что админка показывает как стартовые.

const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : d }
const text = (v) => String(v ?? '').replace(/\s+/g, ' ').trim()

/** значения по умолчанию в формате админки: { k, n, d, p, pct?, ipad, on, ... } */
export const svcDefaults = () => SVC.map((x) => ({ ...x, ipad: !!x.ipad, on: true }))

/**
 * Услуги сайта. Если в админке список сохранён — он главный: выключенные не показываются, удалённые исчезают, новые появляются.
 * Иконка и признак «для любого устройства» берутся у встроенной услуги с тем же ключом.
 */
export const mergeSvc = (setting) => {
  if (!Array.isArray(setting) || !setting.length) return SVC
  const out = setting.filter((x) => x && x.k && text(x.n) && x.on !== false).map((x) => {
    const base = SVC.find((b) => b.k === x.k) || {}
    const item = { ...base, k: x.k, n: text(x.n), d: text(x.d), p: num(x.p), ipad: !!x.ipad }
    if (x.pct != null && x.pct !== '') { item.pct = num(x.pct); item.p = 0 } else delete item.pct
    return item
  })
  return out
}

/** значения по умолчанию в формате админки: [{ k, n, d, price, from, on, tariff? }] */
export const dlvDefaults = () => Object.keys(DLV).map((k) => ({ k, n: DLV[k].n, d: DLV[k].d, price: DLV[k].c, from: !!DLV[k].c && !DLV[k].tariff, on: true, ...(DLV[k].tariff ? { tariff: true } : {}) }))

/**
 * Способы получения в корзине: { [k]: { n, d, c, from, tariff } }. «Экспресс» живёт на странице «Доставка» и в корзину не попадает.
 * Самовывоз остаётся всегда: без него нельзя оформить заказ, если выключить всё.
 */
export const mergeDlv = (setting) => {
  if (!Array.isArray(setting) || !setting.length) return DLV
  const out = {}
  setting.forEach((x) => {
    if (!x || !x.k || x.k === 'express' || x.on === false || !text(x.n)) return
    const base = DLV[x.k] || {}
    out[x.k] = { ...base, n: text(x.n), d: text(x.d), c: num(x.price), from: !!x.from, ...(x.tariff || base.tariff ? { tariff: true } : {}) }
  })
  if (!out.pickup) out.pickup = DLV.pickup
  return out
}

/** «от 690 ₽» / «Бесплатно» / «по тарифу СДЭК» */
export const dlvCost = (d) => (d.tariff ? 'по тарифу СДЭК' : (d.c ? `${d.from ? 'от ' : ''}${d.c.toLocaleString('ru-RU')} ₽` : 'Бесплатно'))
