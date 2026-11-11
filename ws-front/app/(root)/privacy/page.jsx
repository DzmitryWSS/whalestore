import LegalPage from '../_components/legal-page'
import { withSeo } from '@/lib/seo'

const baseMeta = {
    title: 'Политика обработки персональных данных | Whale store',
    description: 'Политика обработки персональных данных Whale store: какие данные мы собираем, зачем и как их защищаем.',
}

const page = () => <LegalPage kind="privacy" />

export default page

export const metadata = withSeo(baseMeta, '/privacy')
