// Server-side helpers for <head>: the admin «SEO» settings (titles / descriptions of pages and categories, category texts).
// The setting is read when a page is rendered; after a save in the admin the site cache is reset («Тексты и контент»), so the
// new text appears without a rebuild. If the API cannot be reached, the pages keep their built-in templates.
import { axiosClient } from '@/http/axios'
import { withSeo, applyOverride, overrideOf } from '@/lib/seo'

export const getSeoSettings = async () => {
  try {
    const { data } = await axiosClient.get('/settings/public/seo')
    return data && typeof data === 'object' ? data : {}
  } catch {
    return {}
  }
}

/**
 * Metadata of a site page with the admin override applied.
 * @param {string} key the page key in the admin «SEO» → «Страницы» (home, catalog, repair, tradein, picker, delivery, warranty, returns, contacts, faq, promo)
 */
export const pageMeta = async (key, baseMeta, path, o) => {
  const seo = await getSeoSettings()
  return withSeo(applyOverride(baseMeta, overrideOf(seo, 'pages', key)), path, o)
}

/** a category's admin entry: { t, d, text } or {} */
export const categorySeo = async (slug) => overrideOf(await getSeoSettings(), 'cats', slug) || {}
