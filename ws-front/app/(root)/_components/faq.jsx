"use client"
import React, { useState } from 'react'

export default function FAQ({ items = [] }) {
    const [openIndex, setOpenIndex] = useState(0)

    // the admin's list («FAQ») wins; the built-in one is the fallback when the admin has nothing
    const fallback = [
        {
            q: "Техника оригинальная?",
            a: "Да. Продаём только оригинальные устройства, проверяем каждое перед продажей и даём гарантию 1 год. Можно приехать в магазин на Бухарестской и посмотреть товар вживую."
        },
        {
            q: "Как работает Халва 0-0-36?",
            a: "Рассрочка по карте Халва: без первоначального взноса, на срок до 36 месяцев. Цена в рассрочку — как при оплате картой; платёж в месяц указан в карточке каждого товара."
        },
        {
            q: "Почему цена картой выше, чем наличными?",
            a: "Наличными — без наценки. При оплате по QR-коду (СБП) цена выше на 12%, картой и в рассрочку — на 15%. Итог по каждому способу видно при оформлении."
        },
        {
            q: "Как работает трейд-ин?",
            a: "Оставьте заявку или приходите с устройством. Оценим его в магазине при вас, и сумма пойдёт в счёт новой техники — останется доплатить разницу. Менеджер магазина вправе уменьшить стоимость, если есть неустранимые дефекты."
        },
        {
            q: "Сколько стоит и как быстро доставка?",
            a: "По Санкт-Петербургу курьер привезёт в день заказа, от 690 ₽. Самовывоз — бесплатно. По России отправляем СДЭК и Почтой России по тарифу перевозчика."
        }
    ]
    const given = items.filter(x => x && String(x.q || '').trim() && String(x.a || '').trim())
    const faqs = given.length ? given : fallback

    return (
        <section className="section" id="faq">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">FAQ</span>
                    <h2>Частые вопросы</h2>
                </div>
            </div>
            <div className="wc-list">
                {faqs.map((f, i) => {
                    const isOpen = openIndex === i
                    return (
                        <div key={i} className={`wc-i ${isOpen ? 'open' : ''}`}>
                            <button
                                type="button"
                                className="wc-h"
                                aria-expanded={isOpen}
                                onClick={() => setOpenIndex(isOpen ? -1 : i)}
                            >
                                <span>{f.q}</span>
                                <i className="wc-pl" aria-hidden="true" />
                            </button>
                            {/* every answer is in the server HTML (for search engines); a closed one is just hidden */}
                            <div className="wc-b" hidden={!isOpen}>
                                <p>{f.a}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}
