import CheckoutClient from './CheckoutClient'
import { withSeo } from '@/lib/seo'

const baseMeta = {
    title: 'Оформление заказа | Whale store',
    robots: { index: false, follow: false },
}

const page = () => <CheckoutClient />

export default page

export const metadata = withSeo(baseMeta, '/checkout')
