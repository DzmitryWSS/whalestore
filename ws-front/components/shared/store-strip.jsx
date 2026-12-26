import { Clock3, MapPin } from 'lucide-react'
import { pickupPoints } from '@/lib/pickup-points.mjs'
import { HOURS_TEXT } from '@/lib/site-hours'
import './store-addresses.css'

export default function StoreStrip() {
    return (
        <div className="topinfo ws-locations">
            <div className="wrap">
                {pickupPoints.map(p => (
                    <a key={p.id} href={p.map} target="_blank" rel="noopener noreferrer" title={'м. ' + p.metro}>
                        <MapPin size={15} aria-hidden="true" />
                        {p.address}<span> · м. {p.metro}</span>
                    </a>
                ))}
                <span><Clock3 size={15} aria-hidden="true" />{HOURS_TEXT}</span>
                <span className="ws-halva">Халва 0-0-36</span>
                <a className="ws-shipping" href="/delivery">Доставка по СПб и России</a>
            </div>
        </div>
    )
}
