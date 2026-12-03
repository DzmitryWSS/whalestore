"use client"
// «Купить долями онлайн сейчас» under the price of a card / the hero slide. Hidden when «Долями» is switched off in the admin
// or the item cannot be bought now (no link — see lib/dolyami-checkout.js).
import Link from 'next/link'
import { DOLYAMI_BUY_LABEL } from '@/lib/dolyami-checkout'
import { DOLYAMI } from '@/lib/pricing'
import usePayConfig from '@/lib/use-pay-config'

export default function DolyamiBuyLink({ href, title, className = 'card-dolyami' }) {
    const methods = usePayConfig()
    if (!href || !methods.some(m => m.k === DOLYAMI)) return null
    return (
        <Link prefetch={false} href={href} className={className} aria-label={title ? `${DOLYAMI_BUY_LABEL}: ${title}` : undefined} onClick={(e) => e.stopPropagation()}>
            {DOLYAMI_BUY_LABEL}
        </Link>
    )
}
