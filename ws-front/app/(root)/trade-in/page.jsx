import TradeInPage from "./_components/TradeInPage"
import { pageMeta } from '@/lib/seo-server'

const baseMeta = {
    title: 'Трейд ин в Санкт-Петербурге | Whale store',
    description: 'Whale store - Обменять старый телефон на новый, в нашем магазине мы обменяем ваш старый смартфон на новый с максимальной выгодой для вас!',
}

const page = () => <TradeInPage />

export default page

// the admin «SEO» → «Страницы» wins over the template above
export const generateMetadata = () => pageMeta('tradein', baseMeta, '/trade-in')
