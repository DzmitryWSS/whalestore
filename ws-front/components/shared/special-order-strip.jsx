"use client"
import React from 'react'
import { useHelp } from '@/components/store/use-help'
import { useSpecialOrder } from '@/components/store/use-special-order'

export default function SpecialOrderStrip({ className = '' }) {

    return (
        <div className={`so-strip ${className}`.trim()} role="region" aria-label="Привезти под заказ">
            <span className="so-ic" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 7l9-4 9 4v10l-9 4-9-4z" />
                    <path d="M3 7l9 4 9-4M12 11v10M7.5 5l9 4" />
                </svg>
            </span>
            <span className="so-strip-text">
                <b>Не нашли нужное?</b> Привезём любое устройство под заказ за 3–4 дня после предоплаты 2&nbsp;000&nbsp;₽.
                <br className="hidden sm:inline" />
                {" "}Оставьте заявку — мы с вами свяжемся.
            </span>
            <button
                type="button"
                className="btn btn-ink so-strip-btn"
                onClick={() => useSpecialOrder.getState().show('')}
                aria-label="Заказать устройство под заказ"
            >
                Заказать
            </button>
        </div>
    );
}
