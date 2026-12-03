import FaqClient from './FaqClient'
import { FAQ_PAGE as FAQ } from '@/lib/faq-default'
import { axiosClient } from '@/http/axios'
import { pageMeta } from '@/lib/seo-server'
import { faqLd, ldJson } from '@/lib/seo'

const baseMeta = {
    title: 'Вопросы и ответы | Whale store',
    description: 'Ответы на частые вопросы: оригинальность техники, рассрочка Халва, трейд-ин, доставка, гарантия и возврат. Whale store, Санкт-Петербург.',
}

// the same list as the home page block (admin «FAQ»); empty or unreachable — the built-in questions
const getFaq = async () => {
    try {
        const { data } = await axiosClient.get('/settings/public/faq')
        return (Array.isArray(data) ? data : []).filter(x => x && String(x.q || '').trim() && String(x.a || '').trim())
    } catch {
        return []
    }
}

const page = async () => {
    const items = await getFaq()
    const markup = faqLd(items.length ? items : FAQ.map(([q, a]) => ({ q, a })))
    return (
        <>
            {markup && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(markup) }} />}
            <FaqClient items={items} />
        </>
    )
}

export default page

export const revalidate = 300

// the admin «SEO» → «Вопросы и ответы» wins over the template above
export const generateMetadata = () => pageMeta('faq', baseMeta, '/faq')
