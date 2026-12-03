import React from 'react'
import { axiosClient } from '@/http/axios'
import { expressWay } from '@/lib/delivery-express'
import Main from './main'
import { pageMeta } from '@/lib/seo-server'

export const revalidate = 60 // a price changed in the admin shows up within a minute

const baseMeta = {
    title: 'Условия доставки и оплаты техники | Whale store',
    description: 'Whale store - Ознакомьтесь с условиями доставки и оплаты техники! Магазин оригинальной техники с доставкой в Санкт-Петербурге.',
}

// express delivery: the admin «Доставка» setting; when it cannot be read the way is simply not shown (no invented price)
const loadExpress = async () => {
    try {
        const { data } = await axiosClient.get('/settings/public/delivery')
        return expressWay(data)
    } catch {
        return null
    }
}

const page = async () => {
    const express = await loadExpress()
    return (
        <Main express={express} />
    )
}

export default page

// the admin «SEO» → «Страницы» wins over the template above
export const generateMetadata = () => pageMeta('delivery', baseMeta, '/delivery')
