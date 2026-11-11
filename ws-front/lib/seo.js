// Page <head>: every page gets its own og: / twitter: tags built from its own title and description, and a canonical address on the
// production domain (metadataBase in the root layout turns the relative paths below into https://whalestore.ru/…).
// canonical / og:url domain: the production site unless CANONICAL_URL says otherwise (a test environment can point it at itself)
export const SITE_URL = (process.env.CANONICAL_URL || 'https://whalestore.ru').replace(/\/+$/, '')
const OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: 'Whale store' }

/**
 * @param {{ title?: string, description?: string, robots?: object, openGraph?: object }} meta the page's own title / description
 * @param {string} path the page's address on the site, e.g. '/repair'
 * @param {{ type?: string, images?: object[] }} [o] og:type and the picture when the page has its own (a product)
 */
export const withSeo = (meta, path, o = {}) => {
  const { title, description } = meta
  const images = o.images?.length ? o.images : [OG_IMAGE]
  return {
    ...meta,
    alternates: { canonical: path }, // also on closed pages: otherwise they would inherit the home page's canonical from the layout
    openGraph: { title, description, url: path, siteName: 'Whale store', locale: 'ru_RU', type: o.type || 'website', images },
    twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
  }
}
