"use client"
import React from 'react'

export default function Setup() {
    const services = [
        {
            title: "Дополнительная гарантия +1 год",
            desc: "Ещё 12 месяцев гарантии магазина сверх основной — ремонт или замена за наш счёт",
            price: "15% от цены",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6z" />
                    <path d="M9 12l2 2 4-4" />
                </svg>
            )
        },
        {
            title: "Перенос данных",
            desc: "Контакты, фото, переписки и приложения со старого телефона",
            price: "990 ₽",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 9h13l-3-3M20 15H7l3 3" />
                </svg>
            )
        },
        {
            title: "Установка банковских приложений",
            desc: "Поставим приложения ваших банков и проверим вход",
            price: "990 ₽",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 10l9-6 9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18" />
                </svg>
            )
        },
        {
            title: "Настройка вызовов по Wi-Fi",
            desc: "Звонки через Wi-Fi там, где слабая сотовая связь",
            price: "1 490 ₽",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0" />
                    <circle cx="12" cy="19.2" r="1.2" fill="currentColor" />
                </svg>
            )
        },
        {
            title: "Настройка iCloud",
            desc: "Apple ID, резервные копии, синхронизация фото и контактов",
            price: "990 ₽",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z" />
                </svg>
            )
        },
        {
            title: "«Найти iPhone» — защита от кражи",
            desc: "Включим «Локатор» и защиту украденного устройства",
            price: "990 ₽",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
                    <circle cx="12" cy="11" r="2.5" />
                </svg>
            )
        },
        {
            title: "Настройка семейного доступа",
            desc: "Общие покупки, подписки и «Экранное время» для детей",
            price: "990 ₽",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="9" cy="8" r="3" />
                    <circle cx="17" cy="9" r="2.3" />
                    <path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5M15 15.2c2.6-.3 4.8 1.2 5.6 4.3" />
                </svg>
            )
        },
        {
            title: "Установка Microsoft Office на iPad",
            desc: "Word, Excel и PowerPoint — готово к работе",
            price: "4 990 ₽",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="4" y="4" width="16" height="16" rx="3" />
                    <path d="M9 9h6M9 12h6M9 15h4" />
                </svg>
            )
        },
        {
            title: "Подарочная лента",
            desc: "Красиво упакуем, если покупаете в подарок",
            price: "Бесплатно",
            icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="4" y="9" width="16" height="11" rx="1.5" />
                    <path d="M12 9v11M4 13h16M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z" />
                </svg>
            )
        }
    ]

    // Yandex builds the mobile snippet from page text; this service list (warranty +1 year…) was shown instead of the description.
    // <!--noindex--> keeps it out of the snippet, the meta description wins.
    const mark = (s) => <span hidden dangerouslySetInnerHTML={{ __html: s }} />
    return (
        <>
        {mark('<!--noindex-->')}
        <section className="section" id="setup">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">Сервис при покупке</span>
                    <h2>Настроим устройство для вас</h2>
                </div>
                <span className="sec-sub">Заберёте телефон уже готовым: с вашими данными, приложениями и защитой. Выберите услуги при оформлении заказа.</span>
            </div>
            <div className="svc-grid">
                {services.map((s, idx) => (
                    <div key={idx} className="svc-card">
                        <span className="svc-ic">{s.icon}</span>
                        <b>{s.title}</b>
                        <small>{s.desc}</small>
                        <span className="svc-p">{s.price}</span>
                    </div>
                ))}
            </div>
        </section>
        {mark('<!--/noindex-->')}
        </>
    )
}
