import { flattenProductsAll } from '@/components/helpers/helpers'

// The home page passes products from server to client components: everything that is passed is serialized into the HTML.
// Product objects from the API carry 40+ spec fields and every image of every variant — keep only what the cards, the cart and compare need.
const slimVariant = (v) => ({
  id: v.id,
  price: v.price,
  oldPrice: v.oldPrice,
  discount: v.discount,
  isAvailable: v.isAvailable,
  memoryId: v.memoryId,
  colorId: v.colorId,
  diagonal: v.diagonal,
  size: v.size,
  memory: v.memory ? { id: v.memory.id, name: v.memory.name } : null,
  color: v.color ? { id: v.color.id, name: v.color.name, hex: v.color.hex } : null,
  simTypes: (v.simTypes || []).map(s => ({ id: s.id, simTypeId: s.simTypeId, price: s.price, simType: s.simType ? { id: s.simType.id, name: s.simType.name } : null })),
  images: (v.images || []).slice(0, 1).map(i => ({ path: i.path })),
})

export const slimProduct = (p) => p && ({
  id: p.id,
  title: p.title,
  slug: p.slug,
  brand: typeof p.brand === 'object' ? (p.brand ? { id: p.brand.id, name: p.brand.name } : null) : p.brand,
  brandId: p.brandId,
  categoryId: p.categoryId,
  subgroupId: p.subgroupId,
  category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug } : null,
  isHit: p.isHit,
  isNew: p.isNew,
  isBt: p.isBt,
  diagonal: p.diagonal,
  series: p.series,
  type: p.type,
  screenType: p.screenType,
  resolution: p.resolution,
  refreshRate: p.refreshRate,
  price: p.price,
  variants: (p.variants || []).map(slimVariant),
})

const KNOWN = ['Apple', 'Samsung', 'Xiaomi', 'Google', 'Honor', 'Huawei', 'Realme', 'Poco', 'OnePlus', 'Nothing', 'Sony']
export const brandOf = (p) => {
  const b = typeof p.brand === 'object' ? p.brand?.name : p.brand
  if (b) return String(b).trim()
  const t = p.title || ''
  if (/iphone|apple/i.test(t)) return 'Apple'
  return KNOWN.find(k => new RegExp(k, 'i').test(t)) || ''
}

// brand → number of catalog cards, one per variant/SIM (the same count the catalog shows after the click) for the "Смартфоны по брендам" block
export const brandCounts = (products = []) => {
  const map = new Map()
  products.forEach(p => { const b = brandOf(p); if (b) map.set(b, (map.get(b) || 0) + flattenProductsAll([p]).length) })
  return Array.from(map.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 10)
}
