import FaqClient from './FaqClient'
import { withSeo } from '@/lib/seo'

const baseMeta = {
    title: 'Вопросы и ответы | Whale store',
    description: 'Ответы на частые вопросы: оригинальность техники, рассрочка Халва, трейд-ин, доставка, гарантия и возврат. Whale store, Санкт-Петербург.',
}

const page = () => <FaqClient />

export default page

export const metadata = withSeo(baseMeta, '/faq')
