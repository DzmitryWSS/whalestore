import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { HOURS_TEXT } from '@/lib/site-hours'
import './nevsky-banner.css'

export default function NevskyBanner() {
    return (
        <div className="nevsky-strip">
            <div className="wrap">
                <aside className="nv-launch" aria-label="Открытие магазина на Невском">
                    <div className="nv-copy">
                        <span>Тестовое открытие</span>
                        <h2>Мы открылись на Невском</h2>
                        <p>Невский проспект, д. 150 · м. Площадь Восстания</p>
                    </div>
                    <div className="nv-actions">
                        <a href="#nevsky-map">Как пройти <ArrowUpRight size={18}/></a>
                        <details>
                            <summary>Как забрать заказ <ChevronDown size={16}/></summary>
                            <div>
                                <strong>{HOURS_TEXT}</strong>
                                <p>При оформлении выберите «Самовывоз», затем «Невский проспект, д. 150». Менеджер свяжется с вами, забронирует за вами устройство и будет ждать вас в магазине.</p>
                            </div>
                        </details>
                    </div>
                </aside>
            </div>
        </div>
    )
}
