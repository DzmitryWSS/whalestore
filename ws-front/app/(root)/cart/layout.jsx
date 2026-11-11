import { withSeo } from '@/lib/seo'

// a personal page (the content is the visitor's own): not for search engines
export const metadata = withSeo({
    title: 'Корзина | Whale store',
    description: 'Товары в корзине Whale store.',
    robots: { index: false, follow: false },
}, '/cart')

export default function Layout({ children }) {
    return children
}
