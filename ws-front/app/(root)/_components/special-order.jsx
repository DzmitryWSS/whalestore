"use client"
import React from 'react'
import { useSpecialOrder } from '@/components/store/use-special-order'

export default function SpecialOrder() {
    return (
        <section className="so-home">
            <div className="so-copy">
                <span className="so-ic">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 7l9-4 9 4v10l-9 4-9-4z" />
                        <path d="M3 7l9 4 9-4M12 11v10M7.5 5l9 4" />
                    </svg>
                </span>
                <div>
                    <h2>Нет нужного устройства? Не проблема</h2>
                    <p>Привезём любое устройство под заказ — нужную модель, цвет и объём памяти — за 3–4 дня после предоплаты 2&nbsp;000&nbsp;₽. Оставьте заявку, мы с вами свяжемся.</p>
                </div>
            </div>
            <ol className="so-steps">
                <li><b>01</b>Оставьте заявку</li>
                <li><b>02</b>Внесите предоплату 2&nbsp;000&nbsp;₽</li>
                <li><b>03</b>Привезём за 3–4 дня и проверим при вас</li>
            </ol>
            <button
                className="btn btn-accent"
                onClick={() => useSpecialOrder.getState().show('')}
            >
                Оставить заявку
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
            </button>
        </section>
    )
}
