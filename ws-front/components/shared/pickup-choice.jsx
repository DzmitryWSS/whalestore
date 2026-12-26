"use client"
import { useSyncExternalStore } from 'react'
import { savedPickup, rememberPickup } from '@/lib/pickup-points.mjs'
import { useStores } from '@/components/shared/stores-provider'
import StorePicker from './store-picker'

function subscribe(refresh) {
    window.addEventListener('whale:pickup', refresh)
    return () => window.removeEventListener('whale:pickup', refresh)
}

export function usePickupPoint() {
    const saved = useSyncExternalStore(subscribe, savedPickup, () => undefined)
    return useStores().points.find(p => p.active && p.id === saved?.id)
}

export default function PickupChoice({ compact = false }) {
    const { label } = useStores()
    const chosen = usePickupPoint()
    const options = <StorePicker value={chosen?.id} onChange={rememberPickup} compact={compact} />
    if (!compact) return options
    return (
        <details className="store-details">
            <summary>{chosen ? 'Самовывоз · ' + chosen.address : 'Самовывоз · ' + label}</summary>
            {options}
        </details>
    )
}
