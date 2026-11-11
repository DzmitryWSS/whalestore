"use client"
import React from 'react'
import Link from 'next/link'

export default function Specials() {
    return (
        <section className="section">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">Выгодно</span>
                    <h2>Специальные предложения</h2>
                </div>
                <Link href="/catalog" className="link-u">Все акции</Link>
            </div>
            <div className="promo-g">
                <article className="promo-c dark">
                    <span className="pc-ic">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 9h13l-3-3M20 15H7l3 3" />
                        </svg>
                    </span>
                    <span className="eyebrow">Трейд-ин</span>
                    <h3>Старый смартфон — в зачёт нового</h3>
                    <button
                        className="btn btn-white sm"
                        onClick={() => {
                            const el = document.getElementById('tradein')
                            if (el) el.scrollIntoView({ behavior: 'smooth' })
                        }}
                    >
                        Оценить
                    </button>
                </article>

                <article className="promo-c acc">
                    <span className="pc-ic">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3" y="6" width="18" height="13" rx="2" />
                            <path d="M3 10h18M7 15h4" />
                        </svg>
                    </span>
                    <span className="eyebrow">Халва 0-0-36</span>
                    <h3>0 ₽ взнос, до 36 месяцев</h3>
                    <button
                        className="btn btn-white sm"
                        onClick={() => {
                            const el = document.getElementById('halva')
                            if (el) el.scrollIntoView({ behavior: 'smooth' })
                        }}
                    >
                        Подробнее
                    </button>
                </article>

                <article className="promo-c">
                    <span className="pc-ic">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
                            <path d="M8.5 12l2.5 2.5 4.5-5" />
                        </svg>
                    </span>
                    <span className="eyebrow">Наличными</span>
                    <h3>На 12–15% дешевле, чем картой</h3>
                    <Link href="/catalog" className="btn btn-ink sm">
                        В каталог
                    </Link>
                </article>
            </div>
        </section>
    )
}
