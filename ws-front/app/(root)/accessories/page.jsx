import { notFound } from 'next/navigation'
import { axiosClient } from '@/http/axios'
import { sectionBySlug } from '@/lib/sections'
import AccessoriesClient from './AccessoriesClient'
import { withSeo } from '@/lib/seo'
import { getStaticAcc } from '@/lib/static-acc'

export const revalidate = 60

const baseMeta = {
    title: 'Аксессуары для iPhone и техники Apple в Санкт-Петербурге | Whale store',
    description: 'Чехлы, защитные стёкла, зарядки, кабели и наушники в Санкт-Петербурге: оригинал, гарантия, самовывоз сегодня. Whale store.',
}

// Accessories come from the shop API (category slug "aksessuary")
async function getAccessories() {
    // headphones have their own section: not shown here
    const acc = await axiosClient.get('/product/category/slug/aksessuary/1/1000').then(r => r.data?.data || []).catch(() => [])
    return acc.map(p => ({ ...p, _sub: null }))
}

// the «Аксессуары» section from the admin: its name, the «Все» tab and the subgroup tabs (hidden section = no page)
async function getSection() {
    try {
        const { data } = await axiosClient.get('/sections/public')
        if (!Array.isArray(data) || !data.length) return { section: null, hidden: false }
        const section = sectionBySlug(data, 'aksessuary') // null = hidden in the admin
        return { section, hidden: !section && data.some(c => c.slug === 'aksessuary')}
    } catch {
        return { section: null, hidden: false }
    }
}

// /accessories and /accessories/<tab> (initialSub comes from the tab route)
const page = async ({ initialSub = '' }) => {
    const [products, { section, hidden }, statics] = await Promise.all([getAccessories(), getSection(), getStaticAcc()])
    if (hidden) notFound()
    if (initialSub && !section?.subgroups?.some(t => t.slug === initialSub)) notFound()
    return <AccessoriesClient products={products} statics={statics} section={section} initialSub={initialSub} />
}

export default page

export const metadata = withSeo(baseMeta, '/accessories')
