"use client"
import { useSyncExternalStore } from 'react'
import { savedPickup, rememberPickup } from '@/lib/pickup-points.mjs'
import StorePicker from './store-picker'

function subscribe(refresh) {
    window.addEventListener('whale:pickup', refresh)
    return () => window.removeEventListener('whale:pickup', refresh)
}

export function usePickupPoint() {
    return useSyncExternalStore(subscribe, savedPickup, () => undefined)
}

export default function PickupChoice({ compact = false }) {
    const chosen = usePickupPoint()
    const options = <StorePicker value={chosen?.id} onChange={rememberPickup} compact={compact} />
    if (!compact) return options
    return (
        <details className="store-details">
            <summary>{chosen ? 'Самовывоз · ' + chosen.address : 'Самовывоз · 2 магазина'}</summary>
            {options}
        </details>
    )
}
