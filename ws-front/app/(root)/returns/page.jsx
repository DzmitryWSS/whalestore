import React from 'react'
import Link from 'next/link'
import { pageMeta } from '@/lib/seo-server'

const baseMeta = {
    title: 'Возврат и обмен | Whale store',
    description: 'Условия возврата и обмена товара надлежащего и ненадлежащего качества по Закону «О защите прав потребителей». Магазин Whale store в Санкт-Петербурге.',
}

const STEPS = [
    ['Свяжитесь с нами', 'Позвоните или напишите в Telegram: опишите проблему и номер заказа.'],
    ['Привезите товар', 'В магазин на Бухарестской 94к1 — с чеком, комплектом и упаковкой.'],
    ['Проверка', 'При необходимости проведём проверку качества — до 20 дней по закону.'],
    ['Решение', 'Замена, ремонт или возврат денег тем же способом, которым вы платили.'],
]

const page = () => (
    <>
        <section className="page-head">
            <div className="wrap">
                <div className="crumbs">
                    <Link href="/">Главная</Link>
                    <span>/</span>
                    <span>Возврат</span>
                </div>
                <h1>Возврат и обмен</h1>
                <p style={{ margin: 0, color: 'var(--ink-soft)', maxWidth: 620 }}>Вернём деньги или заменим товар с недостатком по Закону «О защите прав потребителей».</p>
            </div>
        </section>

        <div className="wrap page-body">
            <div className="w-ret">
                <div>
                    <b>Товар ненадлежащего качества</b>
                    <p>Если обнаружен недостаток, заменим товар, отремонтируем его или вернём деньги. В течение 15 дней после покупки технически сложного товара — по любому подтверждённому недостатку, позже — по результатам проверки качества.</p>
                    <p><b>Возврат денег.</b> Деньги возвращаем в течение 10 дней с момента предъявления требования — тем способом, которым была произведена оплата, если мы не договорились об ином (ст. 22 Закона «О защите прав потребителей», п. 7.3 оферты).</p>
                </div>
                <div>
                    <b>Товар надлежащего качества</b>
                    <p>Смартфоны, планшеты, ноутбуки и другие технически сложные товары надлежащего качества обмену и возврату не подлежат. Аксессуары можно вернуть или обменять в течение 14 дней, если сохранены товарный вид, упаковка и чек.</p>
                </div>
            </div>

            <section className="section" style={{ gap: 24, marginTop: 24 }}>
                <h2 className="wc-title" style={{ fontSize: 32 }}>Как вернуть товар</h2>
                <ol className="flow">
                    {STEPS.map(([t, d], i) => (
                        <li key={i} className={i === STEPS.length - 1 ? 'flow-last' : undefined}>
                            <span className="flow-top"><span className="flow-n">Шаг {i + 1}</span></span>
                            <b>{t}</b>
                            <span className="flow-d">{d}</span>
                        </li>
                    ))}
                </ol>
            </section>

            <div className="dlv-cta" style={{ marginTop: 24 }}>
                <div>
                    <b>Гарантийный случай?</b>
                    <span>Сроки гарантии и что в неё не входит — на странице гарантии.</span>
                </div>
                <Link href="/warranty" className="btn btn-white">Условия гарантии</Link>
            </div>
        </div>
    </>
)

export default page

// the admin «SEO» → «Страницы» wins over the template above
export const generateMetadata = () => pageMeta('returns', baseMeta, '/returns')
