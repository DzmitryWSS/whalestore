import { withSeo } from '@/lib/seo'

// the page after an order / request: a service page, closed for search engines and left out of the sitemap
export const metadata = withSeo({
    title: 'Спасибо за заказ | Whale store',
    description: 'Заказ или заявка отправлены. Менеджер Whale store свяжется с вами.',
    robots: { index: false, follow: false },
}, '/thank-you')

export default function Layout({ children }) {
    return children
}
