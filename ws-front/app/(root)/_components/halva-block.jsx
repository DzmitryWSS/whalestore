"use client"
import React from 'react'
import Link from 'next/link'

export default function HalvaBlock() {
    return (
        <section className="halva" id="halva">
            <div className="copy">
                <span className="eyebrow" style={{ color: 'var(--accent-ink)' }}>Рассрочка Халва</span>
                <h2>Купите сейчас —<br />платите потом</h2>
                <p style={{ margin: 0, maxWidth: '480px', fontSize: '18px', color: 'var(--muted)' }}>
                    Любая техника в магазине — в рассрочку с картой Халва: без первого взноса, на срок до 36 месяцев. Платёж в месяц указан в каждой карточке товара.
                </p>
                <Link href="/catalog" className="btn btn-ink" style={{ alignSelf: 'flex-start' }}>
                    Выбрать технику
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
            </div>
            <div className="nums">
                <div className="num">
                    <i className="num-ic">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 7a2 2 0 0 1 2-2h11v4" />
                            <rect x="3" y="7" width="18" height="13" rx="2" />
                            <path d="M16 13.5h2" />
                        </svg>
                    </i>
                    <b>0 ₽</b>
                    <span>первоначальный взнос</span>
                </div>
                <div className="num">
                    <i className="num-ic">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M19 5L5 19" />
                            <circle cx="7" cy="7" r="2.5" />
                            <circle cx="17" cy="17" r="2.5" />
                        </svg>
                    </i>
                    {/* ТЗ п.49: wording is the client's; the text next to «0 %» must be approved by a lawyer (advertising law) before launch */}
                    <b>0%</b>
                    <span>процентов банку. Цена в рассрочку — как при оплате картой</span>
                </div>
                <div className="num acc">
                    <i className="num-ic">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3.5" y="5" width="17" height="15" rx="2" />
                            <path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M12 14h2M8 17h2" />
                        </svg>
                    </i>
                    <b>36</b>
                    <span>месяцев рассрочки</span>
                </div>
            </div>
        </section>
    )
}
