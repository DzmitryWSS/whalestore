"use client"
import { useStores } from '@/components/shared/stores-provider'
export default function StoreOpening() {
    const { points, banner } = useStores()
    const point = points.find(p => p.id === 'nevsky')
    if (!banner || !point.active) return null
    return (
        <aside className="box" style={{ marginTop: 16, display: 'grid', gap: 6 }}>
            <span className="eyebrow">Тестовое открытие</span>
            <strong>Санкт-Петербург, {point.address} · м. {point.metro}</strong>
            <span className="muted">
                При оформлении выберите «Самовывоз», затем «{point.address}». После оформления заказа с вами свяжется менеджер, забронирует за вами устройство и будет ждать вас в магазине.
            </span>
        </aside>
    )
}
