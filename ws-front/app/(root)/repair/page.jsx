import { axiosClient } from '@/http/axios'
import RepairClient from './RepairClient'
import { withSeo } from '@/lib/seo'

export const revalidate = 60 // a price changed in the admin shows up within a minute

const baseMeta = {
    title: 'Ремонт техники Apple в Санкт-Петербурге | Whale store',
    description: 'Ремонт iPhone, iPad, Mac, Apple Watch и AirPods в Санкт-Петербурге: цена и срок сразу, бесплатная диагностика, гарантия 90 дней.',
}

// the price list for all five devices is kept in the admin («Ремонт»); if it cannot be read the client falls back to the built-in table
const loadRepair = async () => {
    try {
        const { data } = await axiosClient.get('/settings/public/repair')
        return data
    } catch {
        return null
    }
}

const page = async () => <RepairClient setting={await loadRepair()} />

export default page

export const metadata = withSeo(baseMeta, '/repair')
