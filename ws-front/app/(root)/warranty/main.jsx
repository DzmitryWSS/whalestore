"use client"
import Link from 'next/link'
import React, { useState } from 'react'
import { skyline } from '@/lib/skyline'
import { HOURS_TEXT } from '@/lib/site-hours'

const MAPURL = 'https://yandex.ru/maps/2/saint-petersburg/?pt=30.391443,59.861169&z=17&l=map'

const svg = (d, size = 26, sw = 1.7) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)

// Icons, same paths as v2.html
const SHIELD = <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>
const WRENCH = <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.4-.6-.6-2.4z" />
const SHOP = <path d="M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10h16M9 20v-5h6v5" />
const PIN = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></svg>
)

const ul = (items) => <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>

const NOT_COVERED = [
    'Механические повреждения: удары, трещины, сколы, вмятины, следы падения',
    'Попадание жидкости, влаги, пыли или посторонних предметов внутрь корпуса',
    'Термические и электрические повреждения, в том числе от неоригинальных или неисправных зарядных устройств',
    'Следы вскрытия, ремонта или замены деталей не в авторизованном сервисе',
    'Изменённый, стёртый или повреждённый серийный номер (IMEI)',
    'Нарушение правил эксплуатации из инструкции производителя',
    'Естественный износ: потёртости корпуса, износ аккумулятора в пределах нормы',
    'Повреждения от действий третьих лиц, животных, стихийных бедствий',
    'Неисправности, вызванные сторонним или неофициальным программным обеспечением',
]

const CONDS = [
    ['Гарантийный срок', <>
        <p>Гарантия действует с даты покупки, указанной в чеке:</p>
        {ul([
            <><b>1 год</b> — смартфоны, планшеты, ноутбуки, часы, игровые консоли, аудио и бытовая техника</>,
            <><b>1 месяц</b> — аксессуары: чехлы, кабели, зарядные устройства, адаптеры, внешние аккумуляторы</>,
            <><b>1, 3 или 6 месяцев</b> — товары, бывшие в употреблении (Б/У): срок указан в карточке конкретного устройства</>,
        ])}
        <p>Срок гарантийного ремонта — до 45 дней. На время ремонта гарантийный срок продлевается.</p>
    </>],
    ['Гарантийные обязательства действуют при выполнении следующих условий', ul([
        'Есть чек или другой документ, подтверждающий покупку в Whale Store',
        'Серийный номер (IMEI) на устройстве совпадает с номером в документах',
        'Устройство сдаётся в полной комплектации',
        'Нет механических повреждений и следов попадания жидкости',
        'Устройство не вскрывалось и не ремонтировалось вне авторизованного сервиса',
        'Устройство использовалось по инструкции производителя',
        'Функция «Локатор» / Find My и блокировка аккаунта отключены',
    ])],
    ['Изделие не подлежит гарантийному ремонту в следующих случаях', ul(NOT_COVERED)],
    ['Обмен и возврат товара надлежащего и ненадлежащего качества', <>
        <p><b>Товар ненадлежащего качества.</b> Если обнаружен недостаток, мы заменим товар, отремонтируем его или вернём деньги по Закону «О защите прав потребителей». В течение 15 дней после покупки технически сложного товара — по любому подтверждённому недостатку, позже — по результатам проверки качества.</p>
        <p><b>Товар надлежащего качества.</b> Смартфоны, планшеты, ноутбуки и другие технически сложные товары обмену и возврату не подлежат (Постановление Правительства РФ № 2463). Аксессуары можно вернуть или обменять в течение 14 дней, если сохранены товарный вид, упаковка и чек.</p>
    </>],
    ['Политика безопасности и гарантийного обслуживания устройств Apple', <>
        <p>Чтобы защитить ваши данные и ускорить обслуживание:</p>
        {ul([
            'Перед обращением сделайте резервную копию в iCloud или на компьютер',
            'Отключите «Локатор» и выйдите из Apple ID — устройства с блокировкой активации не принимаются',
            'Снимите чехол, плёнку и извлеките SIM-карту',
            'При ремонте данные могут быть удалены — сервис за их сохранность не отвечает',
            'Ремонт выполняется по регламенту Apple: может потребоваться замена модуля или устройства целиком',
        ])}
    </>],
]

const Main = () => {
    const [open, setOpen] = useState(0) // first condition is expanded by default, as in v2.html

    return (
        <div className="wrap page-body" style={{ gap: 24, paddingTop: 24 }}>
            <div className="crumbs crumbs-l">
                <Link href="/" style={{ color: 'var(--ink)' }}>Главная</Link>
                <span>/</span>
                <span>Гарантия</span>
            </div>

            <section className="spb-hero spb-hero-w">
                <div className="spb-copy">
                    <span className="eyebrow" style={{ color: 'var(--sky)' }}>Гарантия Whale Store</span>
                    <h1>Гарантия <br />и возврат</h1>
                    <p>Проверяем каждое устройство перед продажей и отвечаем за него после. Если что-то пойдёт не так — разберёмся в нашем магазине в Петербурге.</p>
                    <div className="spb-chips">
                        <span>{svg(SHIELD, 18)}1 год на технику</span>
                        <span>{svg(WRENCH, 18)}Свой сервисный центр</span>
                        <span>{svg(SHOP, 18)}Бухарестская 94к1</span>
                    </div>
                </div>
                <div className="spb-art">
                    <div dangerouslySetInnerHTML={{ __html: skyline({ sky: 1 }) }} style={{ display: 'contents' }} />
                    <div className="w-badge" aria-hidden="true">
                        <svg viewBox="0 0 120 140" width="120" height="140"><path d="M60 6l48 18v38c0 30-21 54-48 64C33 116 12 92 12 62V24z" fill="#2F6BFF" /><path d="M60 20l36 13v29c0 23-16 41-36 49-20-8-36-26-36-49V33z" fill="#fff" fillOpacity=".14" /><path d="M40 66l14 14 28-30" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        <b>1 год</b>
                    </div>
                </div>
            </section>

            <div className="wterms">
                <div className="wt">
                    <span className="wt-ic">{svg(<><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>)}</span>
                    <b>1 год</b>
                    <span className="wt-l">Смартфоны, планшеты, ноутбуки, игровые консоли, колонки и бытовая техника</span>
                </div>
                <div className="wt">
                    <span className="wt-ic">{svg(<path d="M7 3v5M11 3v5M5 8h8v3a4 4 0 0 1-8 0zM9 15v2a4 4 0 0 0 8 0V9" />)}</span>
                    <b>1 месяц</b>
                    <span className="wt-l">Аксессуары: чехлы, кабели, зарядки, док-станции, внешние аккумуляторы, адаптеры</span>
                </div>
                <div className="wt wt-acc">
                    <span className="wt-ic">{svg(WRENCH)}</span>
                    <b>до 45 дней</b>
                    <span className="wt-l">Максимальный срок гарантийного ремонта. На это время гарантия продлевается</span>
                </div>
            </div>

            <p className="w-note">Гарантия считается с даты покупки. Подтверждение — чек или другой документ о покупке. Ремонт выполняют авторизованные сервисные центры производителя или наши сервисные партнёры.</p>

            <section className="section" style={{ gap: 24, marginTop: 40 }}>
                <div className="sec-head">
                    <div>
                        <span className="eyebrow">Если устройство сломалось</span>
                        <h2>Как обратиться по гарантии</h2>
                    </div>
                </div>
                <ol className="flow">
                    <li>
                        <span className="flow-top"><span className="flow-ic">{svg(SHOP)}</span><span className="flow-n">Шаг 1</span></span>
                        <b>Приходите в магазин</b>
                        <span className="flow-d">Бухарестская 94к1 — с устройством, комплектом и чеком</span>
                    </li>
                    <li>
                        <span className="flow-top"><span className="flow-ic">{svg(<><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2M8.5 11l1.8 1.8 3.2-3.2" /></>)}</span><span className="flow-n">Шаг 2</span></span>
                        <b>Осмотр и диагностика</b>
                        <span className="flow-d">Зафиксируем состояние и проверим неисправность</span>
                    </li>
                    <li className="flow-last">
                        <span className="flow-top"><span className="flow-ic">{svg(SHIELD)}</span><span className="flow-n">Шаг 3</span></span>
                        <b>Ремонт или замена</b>
                        <span className="flow-d">Отремонтируем до 45 дней или решим вопрос по закону</span>
                    </li>
                </ol>
            </section>

            <section className="section" style={{ gap: 20, marginTop: 40 }}>
                <h2 className="wc-title">Гарантийные условия</h2>
                <div className="wc-list">
                    {CONDS.map(([title, body], i) => {
                        const on = open === i
                        return (
                            <div key={i} className={`wc-i${on ? ' open' : ''}`}>
                                <button className="wc-h" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} type="button">
                                    <span>{title}</span>
                                    <i className="wc-pl" aria-hidden="true"></i>
                                </button>
                                <div className="wc-b" hidden={!on}>{body}</div>
                            </div>
                        )
                    })}
                </div>
            </section>

            <section className="wc-desk">
                <span className="wc-pin">{PIN}</span>
                <div>
                    <b>Приём гарантийных обращений</b>
                    <a className="addr-link" href={MAPURL} target="_blank" rel="noopener noreferrer">Санкт-Петербург, Бухарестская 94к1</a>
                    <span>{HOURS_TEXT}</span>
                </div>
            </section>

            <div className="dlv-cta" style={{ marginTop: 24 }}>
                <div>
                    <b>Нужна помощь с устройством?</b>
                    <span>Позвоните или напишите — подскажем, что делать, ещё до визита в магазин.</span>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <a className="btn btn-white" href={MAPURL} target="_blank" rel="noopener noreferrer">Как нас найти</a>
                    <a className="btn btn-ghost" href="https://t.me/whalestoreru" target="_blank" rel="noopener noreferrer">Написать в Telegram</a>
                </div>
            </div>
        </div>
    )
}

export default Main
