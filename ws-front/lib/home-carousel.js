import { cheapestOffer, halvaMonthly } from './pricing.js'
import { dolyamiCheckoutHref } from './dolyami-checkout.js'
import { isBurgundy, pngOrWebp, heroPhoto } from './category-photo.js'

// The product carousel on the first screen of the home page. Which products is set in the admin («Витрина и порядок»):
// setting `home` → { carousel: { enabled, auto, items: [{ id, title, slug }] } }.

const photoOf = (v) => (v?.images || []).find(pngOrWebp)

// the variant a slide shows: Burgundy (the colour of the photo) when it is in stock, otherwise the cheapest one — so the photo, the price and the link agree
const slideVariant = (p) => {
  const inStock = (p.variants || []).filter(v => v?.isAvailable)
  const burgundy = inStock.filter(v => isBurgundy(v.color?.name))
  let best = null
  for (const v of burgundy) {
    const o = cheapestOffer({ categoryId: p.categoryId, variants: [v] })
    if (o && (!best || o.price < best.offer.price)) best = { v, offer: o }
  }
  if (best) return { ...best, photo: photoOf(best.v) || burgundy.map(photoOf).find(Boolean) || null }
  const offer = cheapestOffer(p)
  return offer?.available ? { v: offer.variant, offer, photo: photoOf(offer.variant) || heroPhoto(p) } : null
}

/**
 * A slide for a product. null when the product must not be shown: switched off, nothing in stock or no real price / photo.
 * Prices are the catalog's (cash price + the Halva monthly payment), never typed in. The link opens the product on the same variant (colour) as the photo.
 */
export const toSlide = (p) => {
  if (!p || p.isAvailable === false) return null
  const pick = slideVariant(p)
  const photo = pick?.photo
  if (!photo) return null
  const { v, offer } = pick
  const sim = offer.sim?.simTypeId
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    price: offer.price,
    monthly: halvaMonthly(offer.price),
    dolyamiHref: dolyamiCheckoutHref(p, v, offer.sim), // «Купить долями онлайн сейчас» for the variant on the slide
    photo: photo.path,
    color: v.color?.name || '',
    href: `/product/${p.slug}?variant=${encodeURIComponent(v.id)}${sim ? `&sim=${encodeURIComponent(sim)}` : ''}`,
  }
}

// until the owner picks products, the carousel shows the lineup the shop announced (matched by title in the catalog)
const DEFAULT_LINEUP = [/iphone\s*18\s*pro\s*max/i, /iphone\s*18\s*pro\b(?!\s*max)/i, /\bduo\b/i]

/** products of the carousel: the ones from the admin (by slug), or the default lineup found among `fallbackPool` */
export const pickCarouselProducts = (setting, bySlug, fallbackPool = []) => {
  const items = Array.isArray(setting?.items) ? setting.items : []
  if (items.length) return items.map(i => bySlug[i.slug]).filter(Boolean)
  const used = new Set()
  return DEFAULT_LINEUP.map(re => {
    const hit = fallbackPool.find(p => !used.has(p.id) && !p.isBt && re.test(p.title || ''))
    if (hit) used.add(hit.id)
    return hit
  }).filter(Boolean)
}

/** the carousel on the first screen can be switched off in the admin (then the single «Баннер на главной» product is shown) */
export const carouselEnabled = (home) => home?.carousel?.enabled !== false
