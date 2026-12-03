import { Suspense } from 'react'
import PickerClient from './PickerClient'
import { pageMeta } from '@/lib/seo-server'

const baseMeta = {
    title: 'Подбор техники по бюджету | Whale store',
    description: 'Укажите бюджет и что ищете — покажем всю технику, которая в него помещается, лучшие варианты первыми. Whale store, Санкт-Петербург.',
}

const page = () => (
    <Suspense fallback={null}>
        <PickerClient />
    </Suspense>
)

export default page

// the admin «SEO» → «Страницы» wins over the template above
export const generateMetadata = () => pageMeta('picker', baseMeta, '/picker')
