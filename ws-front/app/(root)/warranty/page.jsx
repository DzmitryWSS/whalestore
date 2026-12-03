import React from 'react'
import Main from './main'
import { pageMeta } from '@/lib/seo-server'

const baseMeta = {
    title: 'Гарантия и возврат | Whale store',
    description: 'Гарантия 1 год на технику и 1 месяц на аксессуары, собственный сервисный центр в Санкт-Петербурге, условия обмена и возврата.',
}

const page = () => <Main />

export default page

// the admin «SEO» → «Страницы» wins over the template above
export const generateMetadata = () => pageMeta('warranty', baseMeta, '/warranty')
