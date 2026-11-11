import { notFound } from 'next/navigation'
import { axiosClient } from '@/http/axios'
import CatalogPage from '../page'
import { withSeo } from '@/lib/seo'

export const revalidate = 60

// sections of the catalog that are not API categories (the catalog page filters them itself)
const VIRTUAL = { iphone: 'iPhone', bu: 'Б/У техника' }

const findCategory = async (slug) => {
    if (VIRTUAL[slug]) return { slug, name: VIRTUAL[slug] }
    try {
        const { data } = await axiosClient.get('/category')
        return (data || []).find(c => c.slug === slug && !c.hidden) || null // a section hidden in the admin is not on the site
    } catch {
        return null
    }
}

export async function generateMetadata({ params }) {
    const { slug } = await params
    const cat = await findCategory(slug)
    if (!cat) return {}
    const name = cat.name || slug
    return withSeo({
        title: `${name} в Санкт-Петербурге | Whale Store`,
        description: `${name} в Whale Store: оригинал, гарантия, трейд-ин и рассрочка 0-0-36. Самовывоз и доставка по СПб и России.`,
    }, `/catalog/${slug}`)
}

// /catalog/<category> shows the category itself (it used to bounce to /catalog?cat=…); an unknown category is a 404, not an error
export default async function CatalogSlugPage({ params, searchParams }) {
    const { slug } = await params
    if (!(await findCategory(slug))) notFound()
    const sp = (await searchParams) || {}
    return <CatalogPage searchParams={Promise.resolve({ ...sp, cat: slug })} />
}
