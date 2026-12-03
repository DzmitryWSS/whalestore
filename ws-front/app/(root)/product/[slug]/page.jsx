import { axiosClient } from '@/http/axios'
import { notFound } from 'next/navigation'
import Main from './main'
import { cheapestOffer } from '@/lib/pricing'
import { staticAccessory } from '@/lib/accessories-data'
import { getStaticAcc } from '@/lib/static-acc'
import { cleanTitle } from '@/lib/titles'
import { withSeo, productTitle, productDescription, breadcrumbLd, absUrl, ldJson, plainText, applyOverride, productOverride } from '@/lib/seo'
import { getSeoSettings } from '@/lib/seo-server'
import { catHref } from '@/lib/sections'

const getData = async (slug) => {
   try {
      const cleanSlug = (slug || '').split('?')[0]
      // accessories that are not in the shop database yet (cases, glass, chargers…) have a page of their own
      if (/^acc-/.test(cleanSlug)) {
         const local = staticAccessory(cleanSlug, await getStaticAcc())
         if (local) return local
      }
      const { data } = await axiosClient.get(`/product/slug/${cleanSlug}`)
      return data?.id ? data : null // the API answers 200 with an empty body for an unknown slug
   } catch (error) {
      // the API says there is no such product: a real 404 (not a 200 page with an error text); any other failure keeps the old behaviour
      if (error?.response?.status === 404) return null
      console.log(error)
   }
}

// absolute address of a product photo (the API stores paths relative to its own host)
const imageUrlOf = (img) => {
   const path = img?.url || img?.path || img
   if (!path || typeof path !== 'string') return null
   return path.startsWith('http') ? path : `${process.env.NEXT_PUBLIC_URL || 'https://api.whalestore.ru'}/${path.replace(/^\/+/, '')}`
}
const productImages = (p) => {
   const own = p?.images?.length ? p.images : []
   const all = own.length ? own : (p?.variants || []).flatMap(v => (Array.isArray(v?.images) ? v.images : []))
   return [...new Set(all.map(imageUrlOf).filter(Boolean))].slice(0, 10)
}

export async function generateMetadata({ params }) {
   const slug = (await params).slug
   const product = await getData(slug)

   if (!product) {
       return { title: 'Товар не найден | Whale store', robots: { index: false, follow: false } }
   }

   const name = cleanTitle(product.title)
   const cleanSlug = (slug || '').split('?')[0]
   // the product card in the admin («SEO» block): its own title / description, or «скрыть из поиска»
   const own = productOverride(await getSeoSettings(), cleanSlug)
   const meta = applyOverride({ title: productTitle(name), description: productDescription(product, name) }, own)
   if (own.noindex) meta.robots = { index: false, follow: true }
   const images = productImages(product).slice(0, 1).map(url => ({ url, alt: name }))
   // canonical = the product address without ?variant / ?sim, so every colour / memory link counts for one page
   return withSeo(meta, `/product/${cleanSlug}`, { images })
}

// Product + BreadcrumbList for the page; null while the product could not be loaded
const productLdOf = (data, slug) => {
   const cleanSlug = (slug || '').split('?')[0]
   const name = cleanTitle(data.title)
   const url = absUrl(`/product/${cleanSlug}`)
   // same cheapest-offer rule as the cards and the product page; no price -> no offer (never price 0)
   const offer = cheapestOffer(data)
   const prices = (data.variants || []).flatMap(v => [v?.price, ...(v?.simTypes || []).map(s => s?.price)]).map(Number).filter(n => n > 0 && n >= (offer?.price || 0))
   const highPrice = prices.length ? Math.max(...prices) : null
   const anyAvailable = (data.variants || []).some(v => v?.isAvailable)
   const availability = anyAvailable ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
   const seller = { '@type': 'Organization', name: 'Whale Store', url: absUrl('/') }
   const brandName = data.brand?.name || (typeof data.brand === 'string' ? data.brand : '')

   const productLd = {
       '@context': 'https://schema.org',
       '@type': 'Product',
       name,
       url,
       image: productImages(data),
       description: productDescription(data, name),
       ...(data.article && { sku: String(data.article) }),
       ...(brandName && { brand: { '@type': 'Brand', name: brandName } }),
       ...(data.category?.name && { category: data.category.name }),
       itemCondition: data.isBt ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
       ...(offer && {
           offers: highPrice && highPrice > offer.price
               ? { '@type': 'AggregateOffer', url, priceCurrency: 'RUB', lowPrice: offer.price, highPrice, offerCount: (data.variants || []).length, availability, seller }
               : { '@type': 'Offer', url, priceCurrency: 'RUB', price: offer.price, availability, itemCondition: data.isBt ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition', seller },
       }),
   }

   // the same chain as the crumbs on the page: Главная / Каталог / <category> / <product>
   const crumbs = [['Главная', '/'], ['Каталог', '/catalog']]
   if (data.category?.slug && data.category?.name) crumbs.push([data.category.name, catHref(data.category.slug)])
   crumbs.push([plainText(name), `/product/${cleanSlug}`])
   return { productLd, crumbsLd: breadcrumbLd(crumbs) }

}

const page = async ({ params, searchParams }) => {
   const sp = (await searchParams) || {}
   const slug = (await params).slug

   const data = await getData(slug)
   if (data === null) notFound()

   const ld = data ? productLdOf(data, slug) : null

   return (
      <>
         {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld.productLd) }} />}
         {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld.crumbsLd) }} />}
         <Main data={data} initialVariantId={sp.variant} initialSimId={sp.sim} />
      </>
   )
}

export default page