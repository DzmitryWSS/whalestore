import { withSeo } from '@/lib/seo'

// a personal page (the content is the visitor's own): not for search engines
export const metadata = withSeo({
    title: 'Избранное | Whale store',
    description: 'Избранные товары Whale store.',
    robots: { index: false, follow: false },
}, '/favorites')

export default function Layout({ children }) {
    return children
}
