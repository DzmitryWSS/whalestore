// «Купить долями онлайн сейчас»: a link from a card / the product page to a one-item checkout with «Долями» chosen.
// The ordinary cart is not touched: the checkout reads the item from the URL (app/(root)/checkout/page.jsx).
import { DOLYAMI } from './pricing.js'

export const DOLYAMI_BUY_LABEL = 'Купить долями онлайн сейчас'

const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0 }

/** /checkout?pay=dolyami&product=…&variant=…[&sim=…] for an in-stock priced variant, otherwise null (under-order goods keep their own flow) */
export function dolyamiCheckoutHref(product, variant, sim = null) {
  const slug = String(product?.slug || '').split('?')[0]
  if (!slug || product.isAvailable === false || !variant?.id || !variant.isAvailable) return null
  if (!num(sim?.price) && !num(variant.price)) return null
  const params = new URLSearchParams({ pay: DOLYAMI, product: slug, variant: String(variant.id) })
  if (sim?.id != null) params.set('sim', String(sim.id))
  return `/checkout?${params}`
}

/** the checkout line for the link's product / variant / SIM (count 1), or null when it is gone, out of stock or has no price */
export function quickOrderLine(product, variantId, simId) {
  const variant = (product?.variants || []).find(v => String(v.id) === String(variantId))
  const sim = simId == null || simId === '' ? null : (variant?.simTypes || []).find(s => String(s.id) === String(simId))
  if (simId != null && simId !== '' && !sim) return null
  if (!dolyamiCheckoutHref(product, variant, sim)) return null
  return { product, count: 1, selectedVariant: variant, selectedColor: variant.color || null, selectedSimtype: sim || null }
}
