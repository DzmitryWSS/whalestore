import TradeInPage from "./_components/TradeInPage"
import { withSeo } from '@/lib/seo'

const baseMeta = {
    title: 'Трейд ин в Санкт-Петербурге | Whale store',
    description: 'Whale store - Обменять старый телефон на новый, в нашем магазине мы обменяем ваш старый смартфон на новый с максимальной выгодой для вас!',
}

const page = () => <TradeInPage />

export default page

export const metadata = withSeo(baseMeta, '/trade-in')
