// sitemap.xml built from the shop database: every visible category, catalog tab, product and article, plus the site pages.
// Rebuilt at most once an hour (and on the admin cache reset). Service pages (cart, checkout, favorites, compare, thank-you,
// admin) are left out — they are closed for search engines.
// Note: a static public/sitemap.xml would shadow this file — keep public/ without one.
import { axiosClient } from '@/http/axios'
import { SITE_URL, redirectMap, productOverride } from '@/lib/seo'
import { catHref, sectionBySlug } from '@/lib/sections'
import { getStaticAcc } from '@/lib/static-acc'

export const revalidate = 3600

const PAGES = [
  ['/', 1.0, 'daily'],
  ['/catalog', 0.9, 'daily'],
  ['/accessories', 0.8, 'daily'],
  ['/trade-in', 0.7, 'weekly'],
  ['/repair', 0.7, 'weekly'],
  ['/picker', 0.6, 'weekly'],
  ['/rassrochka-i-kredit', 0.6, 'monthly'],
  ['/delivery', 0.6, 'monthly'],
  ['/warranty', 0.5, 'monthly'],
  ['/returns', 0.5, 'monthly'],
  ['/contacts', 0.6, 'monthly'],
  ['/faq', 0.5, 'monthly'],
  ['/promo', 0.5, 'weekly'],
  ['/reviews', 0.5, 'weekly'],
  ['/blog', 0.5, 'weekly'],
  ['/privacy', 0.2, 'yearly'],
  ['/consent', 0.2, 'yearly'],
]

// catalog sections that are filters of the catalog page, not API categories
const VIRTUAL_SECTIONS = ['iphone', 'bu']

// product addresses that answer with a 301 in next.config.mjs (redirects()) — a sitemap lists only final addresses
const REDIRECTED_PRODUCTS = new Set([
  'acc-apple-20w',
  'iphone-13-pro-bu', 'iphone-13-mini-128-bu', 'google-pixel-10-pro-xl', 'google-pixel-10-pro',
  'samsung-galaxy-s24-ultra', 'samsung-galaxy-s24', 'macbook-air-13-m4', 'multistayler-dyson-airwrap-compele-long-hs-05',
])

const get = async (url, fallback) => {
  try {
    const { data } = await axiosClient.get(url)
    return data ?? fallback
  } catch {
    return fallback
  }
}

const entry = (path, o = {}) => ({
  url: `${SITE_URL}${path === '/' ? '' : path}`,
  ...(o.lastModified && { lastModified: new Date(o.lastModified) }),
  ...(o.changeFrequency && { changeFrequency: o.changeFrequency }),
  ...(o.priority != null && { priority: o.priority }),
})

export default async function sitemap() {
  const [categories, sections, productsRes, blogRes, seo] = await Promise.all([
    get('/category', []),
    get('/sections/public', []),
    get('/product/all/1/100000', { data: [] }),
    get('/blog/all/1/1000', { data: [] }),
    get('/settings/public/seo', {}),
  ])
  // addresses redirected in the admin and products hidden from search («SEO» in the product card) stay out
  const adminRedirects = redirectMap(seo?.redirects)

  const cats = (Array.isArray(categories) ? categories : []).filter((c) => c?.slug && !c.hidden)
  const hiddenIds = new Set((Array.isArray(categories) ? categories : []).filter((c) => c?.hidden).map((c) => c.id))
  const tree = Array.isArray(sections) ? sections : []
  const products = (productsRes?.data || []).filter((p) => p?.slug && !hiddenIds.has(p.categoryId) && !productOverride(seo, p.slug).noindex)
  const posts = (blogRes?.data || []).filter((b) => b?.slug)

  const urls = new Map() // one entry per address
  const add = (path, o) => {
    if (path.startsWith('/product/') && REDIRECTED_PRODUCTS.has(path.slice('/product/'.length))) return
    if (adminRedirects.has(path)) return
    if (!urls.has(path)) urls.set(path, entry(path, o))
  }

  PAGES.forEach(([path, priority, changeFrequency]) => add(path, { priority, changeFrequency }))

  // categories and their tabs (aksessuary lives at /accessories)
  cats.forEach((c) => {
    add(catHref(c.slug), { priority: 0.8, changeFrequency: 'daily' })
    const sec = sectionBySlug(tree, c.slug)
    ;(sec?.subgroups || []).filter((t) => t?.slug && !t.hidden).forEach((t) => {
      add(c.slug === 'aksessuary' ? `/accessories/${t.slug}` : `/catalog/${c.slug}/${t.slug}`, { priority: 0.7, changeFrequency: 'daily' })
    })
  })
  VIRTUAL_SECTIONS.forEach((slug) => add(`/catalog/${slug}`, { priority: 0.8, changeFrequency: 'daily' }))

  products.forEach((p) => add(`/product/${p.slug}`, { lastModified: p.updatedAt, priority: p.isBt ? 0.6 : 0.7, changeFrequency: 'daily' }))
  // accessories that have a page of their own but are not in the shop database
  ;(await getStaticAcc()).forEach((a) => add(`/product/${a.slug}`, { priority: 0.5, changeFrequency: 'weekly' }))

  posts.forEach((b) => add(`/blog/${b.slug}`, { lastModified: b.updatedAt || b.createdAt, priority: 0.5, changeFrequency: 'monthly' }))

  return [...urls.values()]
}
