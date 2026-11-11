// The big «Смартфоны» tile on the home page shows iPhone 18 Pro in Burgundy (the real studio photo from the catalog).

export const isBurgundy = (name) => /burgundy|бордов/i.test(String(name || ''))
export const pngOrWebp = (i) => /\.(png|webp)$/i.test(i?.path || '')

/**
 * @param {object[]} products the smartphones of the catalog
 * @returns {{ path: string, title: string } | null} the first photo of the Burgundy iPhone 18 Pro (not «Pro Max», not used); null when there is none
 */
export const burgundyIphone18Pro = (products = []) => {
  for (const p of products) {
    if (!/iphone\s*18\s*pro\b(?!\s*max)/i.test(p?.title || '') || p.isBt) continue
    for (const v of p.variants || []) {
      if (!isBurgundy(v.color?.name)) continue
      const img = (v.images || []).find(pngOrWebp)
      if (img) return { path: img.path, title: p.title }
    }
  }
  return null
}

/**
 * The «Аксессуары» tile: a real photo of a case (the tile says «Чехлы, стёкла, зарядки»); without a case — the first accessory with a clean png / webp.
 * @returns {{ path: string, title: string } | null}
 */
export const accessoryPhoto = (products = []) => {
  const first = (p) => {
    for (const v of p?.variants || []) {
      const img = (v.images || []).find(pngOrWebp)
      if (img) return { path: img.path, title: p.title }
    }
    return null
  }
  const usable = products.filter(p => !p?.isBt)
  const cases = usable.filter(p => /чехол|\bcase\b/i.test(p.title || ''))
  for (const p of [...cases, ...usable]) {
    const r = first(p)
    if (r) return r
  }
  return null
}

/**
 * The photo of the home hero (the product flagged «Баннер на главной»: 18 Pro, 18 Pro Max, Neo …): its Burgundy variant when it has one,
 * otherwise the first variant with a clean png / webp.
 * @returns {{ path: string, title: string } | null}
 */
export const heroPhoto = (product) => {
  const variants = product?.variants || []
  const pick = (list) => {
    for (const v of list) {
      const img = (v.images || []).find(pngOrWebp)
      if (img) return { path: img.path, title: product.title }
    }
    return null
  }
  return pick(variants.filter(v => isBurgundy(v.color?.name))) || pick(variants)
}
