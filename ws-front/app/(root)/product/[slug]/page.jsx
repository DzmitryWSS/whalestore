import { axiosClient } from '@/http/axios'
import { notFound } from 'next/navigation'
import Main from './main'
import { cheapestOffer } from '@/lib/pricing'
import { staticAccessory } from '@/lib/accessories-data'
import { cleanTitle } from '@/lib/titles'

const getData = async (slug) => {
   try {
      const cleanSlug = (slug || '').split('?')[0]
      // accessories that are not in the shop database yet (cases, glass, chargers…) have a page of their own
      const local = staticAccessory(cleanSlug)
      if (local) return local
      const { data } = await axiosClient.get(`/product/slug/${cleanSlug}`)
      return data?.id ? data : null // the API answers 200 with an empty body for an unknown slug
   } catch (error) {
      // the API says there is no such product: a real 404 (not a 200 page with an error text); any other failure keeps the old behaviour
      if (error?.response?.status === 404) return null
      console.log(error)
   }
}

export async function generateMetadata({ params }) {
   const slug = (await params).slug
   const product = await getData(slug)

   if (!product) {
       return { title: 'Товар не найден | Whale store', robots: { index: false, follow: false } }
   }

   const title = `${cleanTitle(product.title)} - Купить в Санкт-Петербурге | Whale store`
   const description = product.shortDescription || `Купить ${cleanTitle(product.title)} по выгодной цене с доставкой по Санкт-Петербургу.`
   // Fallback to og-image if product image is not available
   const productImages = product.images?.length > 0 ? product.images : product.variants?.[0]?.images || []
   const firstImage = productImages[0]
   const imagePath = firstImage?.url || firstImage?.path || firstImage
   const imageUrl = imagePath 
      ? (typeof imagePath === 'string' && imagePath.startsWith('http') ? imagePath : `${process.env.NEXT_PUBLIC_URL || 'https://api.whalestore.ru'}/${imagePath}`) 
      : 'https://whalestore.ru/og-image.png'

   return {
       title,
       description,
       alternates: { canonical: `/product/${slug}` },
       openGraph: {
           title,
           description,
           url: `https://whalestore.ru/product/${slug}`,
           images: [{ url: imageUrl }],
           type: 'website'
       },
       twitter: {
           card: 'summary_large_image',
           title,
           description,
           images: [imageUrl]
       }
   }
}

const page = async ({ params, searchParams }) => {
   const sp = (await searchParams) || {}
   const slug = (await params).slug

   const data = await getData(slug)
   if (data === null) notFound()

   let jsonLd = null;
   if (data) {
       // same cheapest-offer rule as the cards and the product page; no price -> no offer (never price 0)
       const offer = cheapestOffer(data)

       const productImages = data.images?.length > 0 ? data.images : data.variants?.[0]?.images || [];
       const imageUrls = productImages.map(img => {
           const path = img.url || img.path || img;
           return (typeof path === 'string' && path.startsWith('http')) 
              ? path 
              : `${process.env.NEXT_PUBLIC_URL || 'https://api.whalestore.ru'}/${path}`;
       });

       const brandName = data.brand?.name || data.brand || "Whale store";

       jsonLd = {
           "@context": "https://schema.org",
           "@type": "Product",
           "name": cleanTitle(data.title),
           "image": imageUrls,
           "description": data.shortDescription || data.title,
           "brand": {
               "@type": "Brand",
               "name": brandName
           },
           ...(offer && {
               "offers": {
                   "@type": "Offer",
                   "url": `https://whalestore.ru/product/${slug}`,
                   "priceCurrency": "RUB",
                   "price": offer.price,
                   "availability": offer.available ? "https://schema.org/InStock" : "https://schema.org/PreOrder"
               }
           })
       };
   }

   return (
      <>
         {jsonLd && (
            <script
               type="application/ld+json"
               dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
         )}
         <Main data={data} initialVariantId={sp.variant} initialSimId={sp.sim} />
      </>
   )
}

export default page