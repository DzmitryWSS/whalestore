import './nevsky-banner.css'

export default function NevskyBanner() {
  return (
    <div className="nevsky-strip">
    <div className="wrap">
    <aside id="launch">
    <div className="front">
    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220">
    <g fill="none" stroke="#90b4ee" strokeWidth="2">
    <path d="M0 204H300M20 200V19H280V200M12 19H288V10H12ZM15 78H285V86H15ZM20 94H280M20 137H280M36 199V146H116V199ZM46 149V196M104 149V196M181 199V146H262V199ZM192 149V196M250 149V196M129 200V145H169V200M149 145V200"/>
    <path d="M38 69V46a13 13 0 0 1 26 0V69ZM51 33V69M38 49h26"/>
    <path d="M77 69V46a13 13 0 0 1 26 0V69ZM90 33V69M77 49h26"/>
    <path d="M116 69V46a13 13 0 0 1 26 0V69ZM129 33V69M116 49h26"/>
    <path d="M155 69V46a13 13 0 0 1 26 0V69ZM168 33V69M155 49h26"/>
    <path d="M194 69V46a13 13 0 0 1 26 0V69ZM207 33V69M194 49h26"/>
    <path d="M233 69V46a13 13 0 0 1 26 0V69ZM246 33V69M233 49h26"/>
    </g>
    <text x="150" y="126" textAnchor="middle" fill="white" fontFamily="Arial" fontWeight="bold" fontSize="26">Вэйл Стор</text>
    </svg>
    </div>
    <div>
    <b>Тестовое открытие</b>
    <h2>Мы открылись на Невском!</h2>
    <p>Невский проспект, д. 150 · м. Площадь Восстания</p>
    </div>
    <details>
<summary className="btn">Как забрать заказ　↓</summary>
<p>При оформлении выберите «Самовывоз», затем «Невский проспект, д. 150». Менеджер свяжется с вами, забронирует за вами устройство и будет ждать вас в магазине.</p>
</details>
    </aside>
    </div>
    </div>
  )
}
