// The cart lives in localStorage, so its prices can be days old. Before an order is placed the lines are re-priced from the
// shop API (the same /product/slug/:slug the product page uses). Only prices change: a line whose variant disappeared or has
// no price is reported, never silently dropped. The price rule is the server's (ws-b/src/lead/order-check.ts priceLine):
// the SIM row price when it has one, otherwise the variant price.

const slugOf = (p) => String(p?.slug || '').split('?')[0]
const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0 }

/** price of variant `v` for the SIM row `simId` (0 = no price) */
export const freshPrice = (v, simId) => {
  const sim = simId != null ? (v?.simTypes || []).find((s) => String(s.id) === String(simId)) : null
  return num(sim?.price) || num(v?.price)
}

// price the cart shows for a line (same as lib/cart-utils linePrice, without its fallbacks)
const shown = (l) => num(l?.selectedSimtype?.price ?? l?.selectedVariant?.price)

/**
 * @param {object[]} lines cart lines
 * @param {Record<string, object>} freshBySlug product objects from the API, by slug (missing slug = could not be loaded -> line kept as is)
 * @returns {{ lines: object[], changes: {title: string, from: number, to: number}[], problems: {title: string, reason: 'gone'|'unavailable'}[] }}
 */
export const applyFresh = (lines, freshBySlug) => {
  const changes = []
  const problems = []
  const out = lines.map((l) => {
    const p = l?.product
    if (!p) return l
    const fresh = freshBySlug[slugOf(p)]
    if (!fresh) return l
    const v = (fresh.variants || []).find((x) => x.id === l.selectedVariant?.id)
    if (!v) { problems.push({ title: p.title, reason: 'gone' }); return l }
    const price = freshPrice(v, l.selectedSimtype?.id)
    if (!price || v.isAvailable === false) { problems.push({ title: p.title, reason: 'unavailable' }); return l }
    if (price === shown(l)) return l
    changes.push({ title: p.title, from: shown(l), to: price })
    return {
      ...l,
      selectedVariant: { ...l.selectedVariant, price: v.price, oldPrice: v.oldPrice, isAvailable: v.isAvailable },
      selectedSimtype: l.selectedSimtype ? { ...l.selectedSimtype, price } : l.selectedSimtype,
    }
  })
  return { lines: out, changes, problems }
}

/** loads every distinct product of the cart once and re-prices the lines; network errors keep the old prices */
export async function refreshCartLines(lines) {
  const { axiosClient } = await import('@/http/axios')
  const all = [...new Set(lines.filter((l) => l?.product).map((l) => slugOf(l.product)).filter(Boolean))]
  const isAcc = (l) => !!l?.product?._static
  const accSlugs = new Set(lines.filter(isAcc).map((l) => slugOf(l.product)))
  const slugs = all.filter((s) => !accSlugs.has(s))
  const fresh = {}
  await Promise.all(slugs.map((s) => axiosClient.get(`/product/slug/${encodeURIComponent(s)}`).then((r) => { if (r.data?.variants) fresh[s] = r.data }).catch(() => { })))
  // ready-made accessories (admin «Аксессуары»): prices come from one list; one that is switched off / deleted is «gone»
  let accFailed = []
  if (accSlugs.size) {
    const { getStaticAcc } = await import('./static-acc')
    const list = await getStaticAcc()
    if (list.length) accSlugs.forEach((s) => { fresh[s] = list.find((a) => a.slug === s) || { variants: [] } })
    else accFailed = [...accSlugs] // the list did not load: keep the old prices
  }
  return { ...applyFresh(lines, fresh), failed: [...slugs.filter((s) => !fresh[s]), ...accFailed] }
}
