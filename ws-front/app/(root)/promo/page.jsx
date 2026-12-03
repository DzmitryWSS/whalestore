import { axiosClient } from '@/http/axios'
import { promoCampaigns } from '@/lib/campaigns'
import PromoClient from './PromoClient'
import { pageMeta } from '@/lib/seo-server'

export const revalidate = 60 // a promotion added or ended in the admin shows up within a minute

const baseMeta = {
    title: 'Акции и спецпредложения | Whale store',
    description: 'Акции Whale store в Санкт-Петербурге: трейд-ин, рассрочка Халва 0-0-36, самая низкая цена при оплате наличными и товары со скидкой.',
}

const loadCampaigns = async () => {
    try {
        const { data } = await axiosClient.get('/campaign/active')
        return promoCampaigns(data)
    } catch {
        return []
    }
}

const page = async () => <PromoClient campaigns={await loadCampaigns()} />

export default page

// the admin «SEO» → «Страницы» wins over the template above
export const generateMetadata = () => pageMeta('promo', baseMeta, '/promo')
