// Accessories that are not in the API yet (cases, glasses, chargers…), ported from v2.html (ACC).
// They are shaped like API products so cards, the cart and checkout work with them as-is.
export const PHONES = [
  ['iphone-18-pro', 'iPhone 18 Pro'], ['iphone-18-pro-max', 'iPhone 18 Pro Max'], ['iphone-18', 'iPhone 18'],
  ['iphone-17-pro-max', 'iPhone 17 Pro Max'], ['iphone-17-pro', 'iPhone 17 Pro'], ['iphone-17', 'iPhone 17'], ['iphone-air', 'iPhone Air'],
  ['iphone-16-pro-max', 'iPhone 16 Pro Max'], ['iphone-16-plus', 'iPhone 16 Plus'], ['iphone-15-pro', 'iPhone 15 Pro'],
  ['iphone-15', 'iPhone 15'], ['samsung-galaxy-s25', 'Galaxy S25'],
]
const IPH = PHONES.filter(x => /^iphone/.test(x[0])).map(x => x[0])
const ALLPH = PHONES.map(x => x[0])

export const ASUB = {
  case: 'Чехлы', glass: 'Защитные стёкла', charger: 'Зарядки', cable: 'Кабели',
  magsafe: 'MagSafe', audio: 'Наушники', tracker: 'Трекеры', stylus: 'Стилусы',
}
export const ATYPE = {
  case: 'Чехол', glass: 'Защитное стекло', charger: 'Зарядное устройство', cable: 'Кабель',
  magsafe: 'Беспроводная зарядка', audio: 'Наушники', tracker: 'Трекер', stylus: 'Стилус',
}

const mk = (id, title, sub, price, fits, o = {}) => ({
  id: `acc-${id}`,
  slug: `acc-${id}`,
  title,
  brand: o.brand || 'Apple',
  category: { id: 4, slug: 'aksessuary', name: 'Аксессуары' },
  categoryId: 4,
  isHit: o.label === 'Хит',
  description: o.desc || '',
  _static: true,
  _sub: sub,
  _fits: fits,
  price,
  variants: [{
    id: `acc-${id}-v`,
    price,
    isAvailable: true,
    images: [],
    simTypes: [],
    memory: null,
    color: { id: `acc-${id}-c`, name: o.color?.[0] || '', hex: o.color?.[1] || '#E6E9EE' },
  }],
})

export const STATIC_ACC = []
PHONES.forEach(([key, name]) => {
  const sam = /samsung/.test(key)
  STATIC_ACC.push(mk(`case-${key}`, (sam ? 'Чехол прозрачный для ' : 'Чехол Clear Case с MagSafe для ') + name, 'case', sam ? 1490 : 1990, [key], { brand: sam ? 'Samsung' : 'Apple', color: ['Прозрачный', '#E6EEF6'] }))
  STATIC_ACC.push(mk(`glass-${key}`, 'Защитное стекло для ' + name, 'glass', 990, [key], { brand: 'Whale Store' }))
})
STATIC_ACC.push(mk('apple-20w', 'Apple 20W USB-C Power Adapter', 'charger', 2490, ALLPH, { label: 'Хит', color: ['Белый', '#F2F2F0'] }))
STATIC_ACC.push(mk('usbc-cable', 'Кабель USB-C — USB-C, 1 м', 'cable', 1290, ALLPH, { color: ['Белый', '#F2F2F0'] }))
STATIC_ACC.push(mk('magsafe', 'Зарядное устройство MagSafe, 1 м', 'magsafe', 4490, IPH, { color: ['Белый', '#F2F2F0'] }))
STATIC_ACC.push(mk('airtag', 'AirTag', 'tracker', 3490, IPH, { color: ['Белый', '#F2F2F0'] }))
STATIC_ACC.push(mk('samsung-25w', 'Samsung 25W Power Adapter', 'charger', 1990, ['samsung-galaxy-s25'], { brand: 'Samsung', color: ['Чёрный', '#2B2B2E'] }))

// the product page of a static accessory (/product/acc-…): the same object the cards and the cart use
export const staticAccessory = (slug) => STATIC_ACC.find((a) => a.slug === String(slug || '').split('?')[0]) || null

// v2 phone key for a product title ("Apple iPhone 17 Pro Max 256GB" → iphone-17-pro-max)
export const phoneKeyOf = (title = '') => {
  const t = title.toLowerCase().replace(/\s+/g, ' ')
  const hit = [...PHONES].sort((x, y) => y[1].length - x[1].length).find(([, name]) => {
    const i = t.indexOf(name.toLowerCase())
    // "iPhone 15 Pro" must not match "iPhone 15 Pro Max", "iPhone 15" must not match "iPhone 15 Plus"
    return i >= 0 && !/^\s*(max|plus|pro|ultra)\b/.test(t.slice(i + name.length))
  })
  return hit ? hit[0] : null
}

// phone model named in a title (null = universal accessory)
const MODEL_RE = /iPhone\s*(?:\d+\s*(?:Pro\s*Max|Pro|Plus|mini|e)?|Air)|Galaxy\s+(?:S|Z\s*Fold|Z\s*Flip|A)\s*\d+(?:\s*(?:Ultra|FE|\+|Plus))?/i
export const modelOfTitle = (t = '') => {
  const m = t.match(MODEL_RE)
  return m ? m[0].replace(/\s+/g, ' ').trim().toLowerCase() : null
}

// accessory type of an API product (the API has no sub-category field)
export const subOfTitle = (t = '') => {
  if (/airtag|метк|tracker/i.test(t)) return 'tracker'
  if (/стилус|pencil/i.test(t)) return 'stylus'
  if (/magsafe/i.test(t)) return 'magsafe'
  if (/чехол|case|бампер/i.test(t)) return 'case'
  if (/стекл|glass|плёнк|пленк/i.test(t)) return 'glass'
  if (/кабел|cable|шнур/i.test(t)) return 'cable'
  if (/адаптер|adapter|зарядн|charger|блок питания|power/i.test(t)) return 'charger'
  return null
}
export const subOf = (p) => p._sub || subOfTitle(p.title)

const ORDER = { case: 0, glass: 1, charger: 2, magsafe: 3, cable: 4, tracker: 5 }

// A phone charges at 20–30 W: laptop adapters (67 W, 140 W…) and the Apple Pencil (an iPad stylus) are not offered with a phone.
const PHONE_MAX_WATT = 30
export const wattOf = (t = '') => { const m = String(t).match(/(\d{2,3})\s*(?:w\b|вт)/i); return m ? Number(m[1]) : null }
export const fitsPhone = (a) => {
  const sub = subOf(a)
  if (sub === 'stylus') return false
  if (sub === 'charger') { const w = wattOf(a.title); if (w && w > PHONE_MAX_WATT) return false }
  return true
}

// A ready-made (static) charger is not shown when the shop already sells a real charger of the same power: «20W USB-C Power Adapter»
// next to «Адаптер питания Apple USB-C 20ВТ» was one product twice. The real product (its price is set in the admin) wins.
export const staticWithout = (apiList = []) => {
  const watts = new Set(apiList.filter(a => subOf(a) === 'charger').map(a => wattOf(a.title)).filter(Boolean))
  return STATIC_ACC.filter(a => !(a._sub === 'charger' && a.brand === 'Apple' && watts.has(wattOf(a.title))))
}

// what goes with the given phone: static ones for its model + real API accessories (universal or for this model) + audio
export const accessoriesFor = (phone, apiList = []) => {
  const key = phoneKeyOf(phone?.title || '')
  const pool = staticWithout(apiList)
  const stat = key ? pool.filter(a => a._fits.includes(key)) : pool.filter(a => ['charger', 'cable'].includes(a._sub))
  const model = modelOfTitle(phone?.title)
  const isPhone = !!key || phone?.categoryId === 1
  const real = apiList.filter(a => { const m = modelOfTitle(a.title); return (!m || m === model) && (!isPhone || fitsPhone(a)) })
  const list = [...stat, ...real]
  return list.sort((a, b) => (ORDER[subOf(a)] ?? 9) - (ORDER[subOf(b)] ?? 9))
}
