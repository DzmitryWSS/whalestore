import { notFound } from 'next/navigation'
import { axiosClient } from '@/http/axios'
import CatalogPage from '../../page'
import { withSeo } from '@/lib/seo'
import { sectionBySlug } from '@/lib/sections'

export const revalidate = 60

const find = async (slug, sub) => {
    try {
        const { data } = await axiosClient.get('/sections/public')
        const sec = sectionBySlug(Array.isArray(data) ? data : [], slug)
        return { sec, tab: sec?.subgroups?.find(t => t.slug === sub) || null }
    } catch {
        return { sec: null, tab: null }
    }
}

export async function generateMetadata({ params }) {
    const { slug, sub } = await params
    const { sec, tab } = await find(slug, sub)
    if (!tab) return {}
    return withSeo({
        title: `${tab.name} — ${sec.name} в Санкт-Петербурге | Whale Store`,
        description: `${tab.name} (${sec.name}) в Whale Store: оригинал, гарантия, трейд-ин и рассрочка 0-0-36. Самовывоз и доставка по СПб и России.`,
    }, `/catalog/${slug}/${sub}`)
}

// /catalog/<section>/<tab>: the section opened on a tab set in the admin; an unknown or hidden tab is a 404
export default async function CatalogTabPage({ params, searchParams }) {
    const { slug, sub } = await params
    const { tab } = await find(slug, sub)
    if (!tab) notFound()
    const sp = (await searchParams) || {}
    return <CatalogPage searchParams={Promise.resolve({ ...sp, cat: slug, sub })} />
}
