import { axiosClient } from '@/http/axios'
import AccessoriesPage from '../page'
import { withSeo } from '@/lib/seo'
import { sectionBySlug } from '@/lib/sections'

export const revalidate = 60

const tabOf = async (sub) => {
    try {
        const { data } = await axiosClient.get('/sections/public')
        const sec = sectionBySlug(Array.isArray(data) ? data : [], 'aksessuary')
        return { sec, tab: sec?.subgroups?.find(t => t.slug === sub) || null }
    } catch {
        return { sec: null, tab: null }
    }
}

export async function generateMetadata({ params }) {
    const { sub } = await params
    const { sec, tab } = await tabOf(sub)
    if (!tab) return {}
    return withSeo({
        title: `${tab.name} — ${sec?.name || 'Аксессуары'} в Санкт-Петербурге | Whale store`,
        description: `${tab.name} для iPhone и техники Apple в Санкт-Петербурге: оригинал, гарантия, самовывоз сегодня. Whale store.`,
    }, `/accessories/${sub}`)
}

// /accessories/<tab>: the accessories page opened on a tab set in the admin («Разделы и подгруппы»)
export default async function AccessoriesTabPage({ params }) {
    const { sub } = await params
    return <AccessoriesPage initialSub={sub} />
}
