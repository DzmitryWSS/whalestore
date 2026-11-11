import CompareClient from './CompareClient'
import { withSeo } from '@/lib/seo'

const baseMeta = {
    robots: { index: false, follow: true },
    title: 'Сравнение товаров | Whale Store',
    description: 'Сравните характеристики смартфонов и другой техники рядом: цена, экран, процессор, память.',
}

export default function ComparePage() {
    return <CompareClient />
}

export const metadata = withSeo(baseMeta, '/compare')
