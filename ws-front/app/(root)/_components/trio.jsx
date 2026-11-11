"use client"
import React from 'react'
import Link from 'next/link'

export default function Trio() {
    return (
        <section className="trio" id="about">
            <div>
                <h3>Честный магазин</h3>
                <p>Работаем онлайн и на маркетплейсах. Приезжайте посмотреть товар вживую — проверим и дадим гарантию.</p>
            </div>
            <div id="service">
                <h3>Сервис и гарантия</h3>
                <p>Собственный сервисный центр с профессиональным оборудованием. Ремонт Apple, Samsung, Xiaomi и других брендов.</p>
                <Link className="link-u" style={{ marginTop: 'auto', alignSelf: 'flex-start' }} href="/repair">
                    Цены на ремонт
                </Link>
            </div>
            <div className="acc">
                <h3>Нужна помощь в подборе?</h3>
                <p>Подберём технику под ваш бюджет — напишите нам или позвоните.</p>
                <a
                    className="link-u"
                    style={{ marginTop: 'auto', alignSelf: 'flex-start', color: '#fff', textDecoration: 'none' }}
                    href="https://t.me/whalestoreru"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Написать в Telegram
                </a>
            </div>
        </section>
    )
}
