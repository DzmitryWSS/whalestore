import { HOURS_TEXT } from '@/lib/site-hours'
import './nevsky-map.css'

const destination = encodeURIComponent('Санкт-Петербург, Невский проспект, 150')
const metro = encodeURIComponent('Санкт-Петербург, метро Площадь Восстания')

export default function NevskyMap() {
    return (
        <div className="map-grid" id="nevsky-map">
            <iframe title="Невский проспект, д. 150 на Яндекс Картах" loading="lazy" src={`https://yandex.ru/map-widget/v1/?ll=30.373081%2C59.928198&text=${destination}&z=17`}></iframe>
            <div className="map-info">
                <div className="box">
                    <span className="eyebrow">Тестовое открытие</span>
                    <a className="addr-big" href={`https://yandex.ru/maps/2/saint-petersburg/?text=${destination}`} target="_blank" rel="noopener noreferrer">Невский проспект, д. 150 ↗</a>
                    <strong>{HOURS_TEXT}</strong>
                    <span className="muted">От метро «Площадь Восстания» выйдите на Невский проспект. Идите по стороне чётных номеров в сторону площади Александра Невского до дома 150.</span>
                </div>
                <a className="btn btn-accent" href={`https://yandex.ru/maps/2/saint-petersburg/?rtext=${metro}~${destination}&rtt=pd`} target="_blank" rel="noopener noreferrer">Пешком от метро ↗</a>
                <a className="btn btn-ink" href={`https://yandex.ru/maps/2/saint-petersburg/?rtext=~${destination}&rtt=pd`} target="_blank" rel="noopener noreferrer">От моего местоположения ↗</a>
            </div>
        </div>
    )
}
