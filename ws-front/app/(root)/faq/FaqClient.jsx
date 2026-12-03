"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { FAQ_PAGE as FAQ } from '@/lib/faq-default'


const FaqClient = ({ items }) => {
    // the admin list («FAQ»: { q, a }) wins; the built-in one is the fallback
    const list = Array.isArray(items) && items.length ? items.map(x => [x.q, x.a]) : FAQ
    const [open, setOpen] = useState(0) // first answer is open by default, as in v2.html

    return (
        <>
            <section className="page-head">
                <div className="wrap">
                    <div className="crumbs">
                        <Link href="/">Главная</Link>
                        <span>/</span>
                        <span>FAQ</span>
                    </div>
                    <h1>Вопросы и ответы</h1>
                    <p style={{ margin: 0, color: 'var(--muted)' }}>Не нашли ответ — напишите консультанту, ответим сразу.</p>
                </div>
            </section>

            <div className="wrap page-body">
                <div className="wc-list">
                    {list.map(([q, a], i) => {
                        const on = open === i
                        return (
                            <div key={i} className={`wc-i${on ? ' open' : ''}`}>
                                <button className="wc-h" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} type="button">
                                    <span>{q}</span>
                                    <i className="wc-pl" aria-hidden="true"></i>
                                </button>
                                <div className="wc-b" hidden={!on}><p>{a}</p></div>
                            </div>
                        )
                    })}
                </div>

                <div className="dlv-cta">
                    <div>
                        <b>Остались вопросы?</b>
                        <span>Позвоните +7 (967) 536-89-03 или напишите в Telegram.</span>
                    </div>
                    <a className="btn btn-white" href="https://t.me/whalestoreru" target="_blank" rel="noopener noreferrer">Написать в Telegram</a>
                </div>
            </div>
        </>
    )
}

export default FaqClient
