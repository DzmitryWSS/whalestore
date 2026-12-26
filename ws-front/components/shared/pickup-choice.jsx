"use client"
import { useSyncExternalStore } from 'react'
import { pickupPoints, savedPickup, rememberPickup } from '@/lib/pickup-points.mjs'
import { HOURS_TEXT } from '@/lib/site-hours'
import './pickup-choice.css'

function subscribe(refresh) {
    window.addEventListener('whale:pickup', refresh)
    return () => window.removeEventListener('whale:pickup', refresh)
}

export function usePickupPoint() {
    return useSyncExternalStore(subscribe, savedPickup, () => undefined)
}

export default function PickupChoice({ compact = false, firstAddress, hours }) {
    const chosen = usePickupPoint()
    const options = (
        <div className="store-options" role="group" aria-label="Магазин для всего заказа">
            {pickupPoints.map(point => (
                <button key={point.id} type="button" disabled={!point.active}
                    aria-pressed={chosen?.id === point.id}
                    onClick={() => rememberPickup(point.id)}>
                    <strong>{chosen?.id === point.id && '✓ '}{point.id === 'bukharest' && firstAddress ? firstAddress : point.address}</strong>
                    <span>м. {point.metro}</span>
                </button>
            ))}
            <small>{hours || HOURS_TEXT} · Один магазин для всего заказа</small>
        </div>
    )
    if (!compact) return options
    return (
        <details className="store-details">
            <summary>{chosen ? 'Самовывоз · ' + chosen.address : 'Самовывоз · 2 магазина'}</summary>
            {options}
        </details>
    )
}
