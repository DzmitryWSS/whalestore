"use client"
import React from 'react'
import Link from 'next/link'

export default function Review() {
    const list = [
        {
            text: "Отличный уютный магазинчик, вежливый и профессиональный персонал, всё покажут и расскажут. Цены более чем приемлемые, есть доставка и рассрочка.",
            name: "Екатерина",
            date: "9 апреля"
        },
        {
            text: "Отличные ребята. Телефон как заявлено, в отличном состоянии. Однозначно рекомендую.",
            name: "Ирина",
            date: "14 марта"
        },
        {
            text: "Соответствует описанию, быстро отвечает, рекомендую.",
            name: "Игорь Компаниец",
            date: "3 апреля"
        }
    ]

    return (
        <section className="section" id="reviews">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">Отзывы</span>
                    <h2>Нам доверяют</h2>
                </div>
                <Link href="/reviews" className="link-u">Все отзывы</Link>
            </div>
            <div className="reviews">
                {list.map((r, i) => (
                    <figure key={i} className="rev">
                        <svg width="32" height="24" viewBox="0 0 32 24" fill="#C9D0DB" aria-hidden="true">
                            <path d="M0 24V14C0 6 4 1 12 0v5c-4 1-6 4-6 8h6v11zM18 24V14c0-8 4-13 12-14v5c-4 1-6 4-6 8h6v11z" />
                        </svg>
                        <blockquote>{r.text}</blockquote>
                        <figcaption>
                            <b>{r.name}</b>
                            <span>{r.date}</span>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </section>
    )
}