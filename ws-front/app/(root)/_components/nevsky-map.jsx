import { Footprints, Navigation, ArrowUpRight } from 'lucide-react'
import { HOURS_TEXT } from '@/lib/site-hours'
import { pickupPoints } from '@/lib/pickup-points.mjs'
import './nevsky-map.css'

const point = pickupPoints.find(p => p.id === 'nevsky')
const destination = encodeURIComponent('Санкт-Петербург, ' + point.address)
const metro = encodeURIComponent('Санкт-Петербург, метро ' + point.metro)

export default function NevskyMap() {
    return (
        <div className="map-grid" id="nevsky-map">
            <iframe title="Невский проспект, д. 150 на Яндекс Картах" loading="lazy"
                src="https://yandex.ru/map-widget/v1/?ll=30.372965%2C59.928298&pt=30.372965%2C59.928298&z=17" />
            <div className="box">
                <span className="eyebrow">Тестовое открытие</span>
                <a className="addr-big" href={point.map} target="_blank" rel="noopener noreferrer">{point.address} <ArrowUpRight size={20}/></a>
                <strong>{HOURS_TEXT}</strong>
                <p>От метро «{point.metro}» идите по чётной стороне Невского проспекта в сторону площади Александра Невского до дома 150.</p>
                <a className="btn btn-accent" href={`https://yandex.ru/maps/2/saint-petersburg/?rtext=${metro}~${destination}&rtt=pd`} target="_blank" rel="noopener noreferrer"><Footprints size={18}/>Пешком от метро</a>
                <a className="btn btn-line" href={`https://yandex.ru/maps/2/saint-petersburg/?rtext=~${destination}&rtt=pd`} target="_blank" rel="noopener noreferrer"><Navigation size={17}/>От моего местоположения</a>
            </div>
        </div>
    )
}
