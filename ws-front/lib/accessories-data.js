// Ready-made accessories (cases, glasses, chargers…) are not catalog products: they live in their own table (ws-b StaticAccessory)
// and are edited in the admin «Аксессуары». The site loads them with lib/static-acc.js and passes the list into the helpers below.
export const PHONES = [
  ['iphone-18-pro', 'iPhone 18 Pro'], ['iphone-18-pro-max', 'iPhone 18 Pro Max'], ['iphone-18', 'iPhone 18'],
  ['iphone-17-pro-max', 'iPhone 17 Pro Max'], ['iphone-17-pro', 'iPhone 17 Pro'], ['iphone-17', 'iPhone 17'], ['iphone-air', 'iPhone Air'],
  ['iphone-16-pro-max', 'iPhone 16 Pro Max'], ['iphone-16-pro', 'iPhone 16 Pro'], ['iphone-16-plus', 'iPhone 16 Plus'], ['iphone-16', 'iPhone 16'],
  ['iphone-15-pro-max', 'iPhone 15 Pro Max'], ['iphone-15-pro', 'iPhone 15 Pro'], ['iphone-15', 'iPhone 15'], ['samsung-galaxy-s25', 'Galaxy S25'],
]

export const ASUB = {
  case: 'Чехлы', glass: 'Защитные стёкла', charger: 'Зарядки', cable: 'Кабели',
  magsafe: 'MagSafe', audio: 'Наушники', tracker: 'Трекеры', stylus: 'Стилусы',
}
export const ATYPE = {
  case: 'Чехол', glass: 'Защитное стекло', charger: 'Зарядное устройство', cable: 'Кабель',
  magsafe: 'Беспроводная зарядка', audio: 'Наушники', tracker: 'Трекер', stylus: 'Стилус',
}

// A row of the ready-made accessories table (ws-b StaticAccessory, edited in the admin «Аксессуары»), shaped like an API product
// so cards, the cart and checkout work with it as-is. slug = id of the card; the variant id in the cart is "<slug>-v" (the server prices the order by it).
export const toAcc = (r) => {
  const price = Number(r.price) || 0
  const photos = Array.isArray(r.photos) ? r.photos : []
  return {
    id: r.slug,
    slug: r.slug,
    title: r.title,
    brand: r.brand || 'Apple',
    category: { id: 4, slug: 'aksessuary', name: 'Аксессуары' },
    categoryId: 4,
    isHit: !!r.isHit,
    description: r.description || '',
    _static: true,
    _sub: r.sub,
    _kind: r.kind || '',
    _fits: Array.isArray(r.fits) ? r.fits : [],
    price,
    variants: [{
      id: `${r.slug}-v`,
      price,
      isAvailable: true,
      images: photos.map((path) => ({ path })),
      simTypes: [],
      memory: null,
      color: { id: `${r.slug}-c`, name: r.colorName || '', hex: r.colorHex || '#E6E9EE' },
    }],
  }
}
export const toAccList = (rows) => (Array.isArray(rows) ? rows : []).filter((r) => r && r.slug && Number(r.price) > 0).map(toAcc)

// the product page of a ready-made accessory (/product/acc-…): the same object the cards and the cart use
export const staticAccessory = (slug, list = []) => list.find((a) => a.slug === String(slug || '').split('?')[0]) || null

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
export const staticWithout = (apiList = [], statics = []) => {
  const watts = new Set(apiList.filter(a => subOf(a) === 'charger').map(a => wattOf(a.title)).filter(Boolean))
  return statics.filter(a => !(a._sub === 'charger' && a.brand === 'Apple' && watts.has(wattOf(a.title))))
}

// what goes with the given phone: static ones for its model + real API accessories (universal or for this model) + audio
// a Samsung charger / adapter is not offered with an iPhone
export const isSamsungAdapter = (a) => subOf(a) === 'charger' && (/samsung|самсунг/i.test(a.title || '') || /samsung/i.test(typeof a.brand === 'object' ? a.brand?.name || '' : a.brand || ''))
const priceOf = (a) => Number(a.variants?.[0]?.price ?? a.price) || Infinity

// «С этим телефоном берут»: the first three places are always the base glass (not anti-spy), the cheapest HOCO and a charger block; the rest keeps its order
export const bundleTop = (list = []) => {
  const spy = (a) => /антишпион|privacy|spy|шпион/i.test(a.title || '')
  const cheapest = (arr) => [...arr].sort((x, y) => priceOf(x) - priceOf(y))[0]
  const glass = cheapest(list.filter(a => subOf(a) === 'glass' && !spy(a)))
  const hoco = cheapest(list.filter(a => /hoco/i.test(`${a.title} ${typeof a.brand === 'object' ? a.brand?.name || '' : a.brand || ''}`)))
  const charger = cheapest(list.filter(a => subOf(a) === 'charger' && a !== hoco && !isSamsungAdapter(a)))
  const top = [glass, hoco, charger].filter(Boolean)
  return [...top, ...list.filter(a => !top.includes(a))]
}

export const accessoriesFor = (phone, apiList = [], statics = []) => {
  const key = phoneKeyOf(phone?.title || '')
  const pool = staticWithout(apiList, statics)
  const stat = key ? pool.filter(a => a._fits.includes(key)) : pool.filter(a => ['charger', 'cable'].includes(a._sub))
  const model = modelOfTitle(phone?.title)
  const isPhone = !!key || phone?.categoryId === 1
  const apple = /iphone/i.test(phone?.title || '') || (!!key && key.startsWith('iphone'))
  const real = apiList.filter(a => { const m = modelOfTitle(a.title); return (!m || m === model) && (!isPhone || fitsPhone(a)) && !(apple && isSamsungAdapter(a)) })
  const list = [...stat, ...real]
  return list.sort((a, b) => (ORDER[subOf(a)] ?? 9) - (ORDER[subOf(b)] ?? 9))
}
