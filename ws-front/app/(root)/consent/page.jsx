import LegalPage from '../_components/legal-page'
import { withSeo } from '@/lib/seo'

const baseMeta = {
    title: 'Согласие на обработку персональных данных | Whale store',
    description: 'Согласие на обработку персональных данных, которое даётся отметкой в форме на сайте Whale store.',
}

const page = () => <LegalPage kind="consent" />

export default page

export const metadata = withSeo(baseMeta, '/consent')
