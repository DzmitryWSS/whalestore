import { pickupPoints, selectedPickup } from '@/lib/pickup-points.mjs'
import './pickup-selector.css'

export default function PickupSelector({ value, onChange }) {
    const point = selectedPickup(value)
    return (
        <fieldset className="pickup-select">
            <legend>Где вам удобно забрать заказ?</legend>
            {pickupPoints.map(p => (
                <label key={p.id} className="pickup-choice">
                    <input type="radio" name="pickupPoint" value={p.id} disabled={!p.active}
                        checked={point?.id === p.id} onChange={() => onChange(p.id)} />
                    <span>
                        <strong>{p.address}</strong>
                        <small>м. {p.metro}</small>
                    </span>
                    <em>{!p.active ? 'Недоступно' : point?.id === p.id ? 'Выбрано ✓' : 'Выбрать'}</em>
                </label>
            ))}
            {point && <a className="addr-link dark" target="_blank" rel="noopener noreferrer"
                href={point.map || 'https://yandex.ru/maps/2/saint-petersburg/?text=' + encodeURIComponent('Санкт-Петербург, ' + point.address)}>
                Показать выбранный магазин на карте ↗
            </a>}
        </fieldset>
    )
}
