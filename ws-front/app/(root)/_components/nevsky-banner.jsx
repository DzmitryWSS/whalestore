import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { HOURS_TEXT } from '@/lib/site-hours'
import './nevsky-banner.css'

function Street() {
    return (
        <svg className="nv-street" viewBox="0 0 480 200" aria-hidden="true">
            <g fill="#c6deff" opacity=".34">
                <circle cx="330" cy="93" r="87" />
                <path d="M0 200V98h15V73h24V51h4v22h25v25h50V74h80v126M360 200V62h41l22-21 22 21h35v138" />
            </g>
            {[[-30,76,0.84],[305,62,0.95],[92,19,1.15]].map(([x,y,k],i) => (
                <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
                    <path fill={i === 2 ? '#dbeaff' : '#83afff'} d="M0 0h182v166H0z"/>
                    <path fill="#123fa7" d="M-5 0h192v5H-5zM0 9h182v2H0zM0 52h182v3H0zM0 97h182v69H0z"/>
                    {[0,1].map(row => [0,1,2,3,4,5].map(col => (
                        <g key={row*6+col} transform={`translate(${11+col*29} ${16+row*42})`}>
                            <path fill="#3263ca" d="M0 30V10a8 8 0 0 1 16 0v20z"/>
                            <path stroke="#dbeaff" d="M8 1v29M0 12h16"/>
                            <path stroke="#133f9d" strokeWidth="2" d="M-2 31h20"/>
                        </g>
                    )))}
                    {i === 2 && <text x="91" y="115" textAnchor="middle" fill="white" fontSize="13" fontWeight="650">Вэйл Стор</text>}
                    {[6,42,78,114,150].map(x => <path key={x} transform={`translate(${x} 122)`} fill={i===2?'#ffe4a0':'#b8d7ff'} d="M0 0h29v39H0z"/>)}
                    <path stroke="#1646a4" strokeWidth="2" d="M0 131h182M92 121v40"/>
                </g>
            ))}
            <path fill="#0b285d" d="M68 200h6v-87h5l4-22H59l4 22h5zm-11-111h28L71 77zM377 200h5v-65h5l3-17h-21l3 17h5zm-9-84h23l-11-10z"/>
            <path fill="#ffefbd" d="M64 94h14l-3 15h-8zM373 121h13l-2 11h-9z"/>
        </svg>
    )
}

export default function NevskyBanner() {
    return (
        <div className="nevsky-strip">
            <div className="wrap">
                <aside className="nv-launch" aria-label="Открытие магазина на Невском">
                    <div className="nv-copy">
                        <span>Тестовое открытие</span>
                        <h2>Мы открылись на Невском!</h2>
                        <p>Невский проспект, д. 150 · м. Площадь Восстания</p>
                    </div>
                    <Street />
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
