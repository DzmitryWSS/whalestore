"use client"
import { useStores } from '@/components/shared/stores-provider'
import { usePickupPoint } from '@/components/shared/use-pickup'
import { rememberPickup } from '@/lib/pickup-points.mjs'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import './nevsky-banner.css'

export default function NevskyBanner() {
    const { points, banner, title } = useStores()
    const chosen = usePickupPoint()
    const point = points.find(p => p.id === 'nevsky')
    if (!banner) return null
    return (
        <div className="nevsky-strip">
            <div className="wrap">
                <aside className="nv-launch" aria-label={title}>
                    <div className="nv-copy">
                        <span>Тестовое открытие</span>
                        <h2>{title}</h2>
                        <p>{point.address} · м. {point.metro}</p>
                    </div>
                    <div className="nv-actions">
                        <a href="/contacts#nevsky-map" onClick={event => {
                            if (!event.metaKey && !event.ctrlKey && document.getElementById('nevsky-map')) {
                                event.preventDefault()
                                document.getElementById('nevsky-map').scrollIntoView({ block: 'start' })
                            }
                        }}>Как пройти <ArrowUpRight size={18}/></a>
                        {point.active ? <details>
                            <summary>Как забрать заказ <ChevronDown size={16}/></summary>
                            <div>
                                <strong>{point.hours}</strong>
                                <p>Выберите этот магазин сейчас или укажите его при оформлении заказа. Менеджер свяжется с вами, забронирует за вами устройство и будет ждать вас в магазине.</p>
                                <button type="button" className="nv-select" aria-pressed={chosen?.id === point.id}
                                    onClick={() => rememberPickup(point.id, point.address)}>
                                    {chosen?.id === point.id ? '✓ Выбрано для самовывоза' : 'Забрать здесь'}
                                </button>
                            </div>
                        </details> : <span>Самовывоз временно недоступен</span>}
                    </div>
                </aside>
            </div>
        </div>
    )
}
