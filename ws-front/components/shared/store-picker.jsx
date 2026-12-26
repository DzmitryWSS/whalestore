import { Check, ArrowUpRight, Clock3 } from 'lucide-react'
import { pickupPoints, selectedPickup } from '@/lib/pickup-points.mjs'
import { HOURS_TEXT } from '@/lib/site-hours'
import './pickup-choice.css'

export default function StorePicker({ value, onChange, compact = false }) {
    const current = selectedPickup(value)
    return (
        <div className="ws-picker" role="group" aria-label="Выбор магазина для всего заказа">
            {!compact && <div className="ws-picker-title">Где вам удобно забрать заказ?</div>}
            {pickupPoints.map(p => (
                <button type="button" className="ws-point" key={p.id} data-store={p.id}
                    aria-pressed={p.id === current?.id} disabled={!p.active} onClick={() => onChange(p.id)}>
                    <span className="ws-tick">{p.id === current?.id && <Check size={14} strokeWidth={3} />}</span>
                    <span><strong>{p.address}</strong>
                        <small><i aria-hidden="true" />м. {p.metro}</small>
                    </span>
                    {!p.active && <small>Недоступно</small>}
                </button>
            ))}
            <div className="ws-picker-foot">
                <span><Clock3 size={15}/>{HOURS_TEXT}</span>
                {current && <a target="_blank" rel="noopener noreferrer" href={current.map}>На карте <ArrowUpRight size={15}/></a>}
            </div>
            <small>Один магазин для всего заказа</small>
        </div>
    )
}
