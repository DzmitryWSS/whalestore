import { axiosClient } from '@/http/axios'
import { staticAccessory } from '@/lib/accessories-data'
import { getStaticAcc } from '@/lib/static-acc'
import { quickOrderLine } from '@/lib/dolyami-checkout'
import { DOLYAMI } from '@/lib/pricing'
import CheckoutClient from './CheckoutClient'
import { withSeo } from '@/lib/seo'

const baseMeta = {
    title: 'Оформление заказа | Whale store',
    robots: { index: false, follow: false },
}

// ?pay=dolyami&product=<slug>&variant=<id>[&sim=<id>] — «Купить долями онлайн сейчас»: one item, the cart is not used.
// Without product = the ordinary checkout of the cart (?pay only preselects the method).
const page = async ({ searchParams }) => {
    const { pay, product, variant, sim } = (await searchParams) || {}
    if (pay !== DOLYAMI || product === undefined) return <CheckoutClient />
    let line = null
    if (typeof product === 'string' && product && typeof variant === 'string' && (sim === undefined || typeof sim === 'string')) {
        try {
            const slug = product.split('?')[0]
            const item = /^acc-/.test(slug) ? staticAccessory(slug, await getStaticAcc()) : (await axiosClient.get(`/product/slug/${encodeURIComponent(slug)}`)).data
            line = item?.id ? quickOrderLine(item, variant, sim) : null
        } catch {
            // the product is gone or the API is down: the client shows «не удалось открыть товар»
        }
    }
    return <CheckoutClient key={JSON.stringify([product, variant, sim])} quickLine={line} />
}

export default page

export const metadata = withSeo(baseMeta, '/checkout')
