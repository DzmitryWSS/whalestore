import { cheapestOffer } from './pricing.js'

/**
 * The variant a product page opens with (the cheapest one that is in stock, else the cheapest priced one — «под заказ»).
 * Pure, so the server renders the same colour, memory, SIM row and photos that the browser starts with.
 * @returns {{ color: object|null, memory: object|null, sim: object|null, images: object[] }}
 */
export const pickInitial = (item, want = {}) => {
  // a card / link names the variant (and the SIM row) the visitor picked: the page opens with exactly that one
  const wanted = want.variantId ? (item?.variants || []).find((v) => String(v.id) === String(want.variantId)) : null
  if (wanted) {
    const sims = wanted.simTypes || []
    const priced = sims.filter((s) => Number(s.price) > 0)
    const sim = sims.find((s) => want.simId && String(s.simTypeId) === String(want.simId))
      || priced.reduce((min, s) => (!min || Number(s.price) < Number(min.price) ? s : min), null)
    return { color: wanted.color || null, memory: wanted, sim: sim || null, images: wanted.images || [] }
  }
  const offer = cheapestOffer(item)
  const variant = offer?.variant || item?.variants?.[0] || null
  if (!variant) return { color: null, memory: null, sim: null, images: [] }
  return { color: variant.color || null, memory: variant, sim: offer?.sim || null, images: variant.images || [] }
}
