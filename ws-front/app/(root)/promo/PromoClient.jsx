"use client"
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { axiosClient } from '@/http/axios'
import { flattenProductsAll } from '@/components/helpers/helpers'
import ProductCart from '@/components/shared/product-cart'

const ico = (d, size = 22) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)

// Icons as in v2.html (I.swap / I.card / I.shield)
const SWAP = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13l-3-3M20 15H7l3 3" /></svg>
const CARD = ico(<><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></>)
const SHIELD = ico(<><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>)

const CARDS = [
    { eyebrow: 'Трейд-ин', title: 'Старая техника — в зачёт новой', text: 'Сдайте смартфон, планшет или часы — стоимость зачтём в покупку.', href: '/trade-in', btn: 'Оценить устройство', icon: SWAP },
    { eyebrow: 'Халва 0-0-36', title: 'Купите сейчас — платите потом', text: '0 ₽ первый взнос, до 36 месяцев. Платёж в месяц — в каждой карточке.', href: '/#halva', btn: 'Подробнее', icon: CARD },
    { eyebrow: 'Наличными', title: 'Самая низкая цена', text: 'Оплата наличными — без наценки: на 12–15% выгоднее, чем по QR или картой.', href: '/catalog', btn: 'В каталог', icon: SHIELD },
]

// a variant is "on sale" when it is available and has an old price above the current one
const onSale = (v) => v?.isAvailable !== false && Number(v?.discount) > 0
const sims = (v) => (v.simTypes || [])

const PromoClient = ({ campaigns = [] }) => {
    const [products, setProducts] = useState(null)

    useEffect(() => {
        let alive = true
        axiosClient.get('/product/all/1/100000')
            .then(r => { if (alive) setProducts(r.data?.data || []) })
            .catch(() => { if (alive) setProducts([]) })
        return () => { alive = false }
    }, [])

    const discounted = useMemo(() => {
        if (!products) return []
        const withSale = products
            .filter(p => !p.isBt && (p.variants || []).some(v => onSale(v) && (sims(v).length ? sims(v).some(s => Number(s.price) > 0) : Number(v.price) > 0)))
            .map(p => ({ ...p, variants: p.variants.filter(v => onSale(v)) }))
        // one card per discounted product (its cheapest discounted variant is shown), as the product grid in v2.html
        return withSale
    }, [products])

    return (
        <>
            <section className="page-head">
                <div className="wrap">
                    <div className="crumbs">
                        <Link href="/">Главная</Link>
                        <span>/</span>
                        <span>Акции</span>
                    </div>
                    <h1>Акции и спецпредложения</h1>
                </div>
            </section>

            <div className="wrap page-body">
                {campaigns.length > 0 && (
                    <div className="promo-g">
                        {campaigns.map(c => (
                            <article className="promo-c" key={c.id}>
                                <span className="eyebrow">{c.until ? `Акция · ${c.until}` : 'Акция'}</span>
                                <h2>{c.title}</h2>
                                {c.text && <p>{c.text}</p>}
                                {c.link && <Link href={c.link} className="btn btn-ink">Подробнее</Link>}
                            </article>
                        ))}
                    </div>
                )}

                <div className="promo-g" style={campaigns.length ? { marginTop: 24 } : undefined}>
                    {CARDS.map(c => (
                        <article className="promo-c" key={c.eyebrow}>
                            <span className="pc-ic">{c.icon}</span>
                            <span className="eyebrow">{c.eyebrow} · без срока</span>
                            <h2>{c.title}</h2>
                            <p>{c.text}</p>
                            <Link href={c.href} className="btn btn-ink">{c.btn}</Link>
                        </article>
                    ))}
                </div>

                {/* the discount block exists only while there are goods with an old price; nothing is shown otherwise */}
                {discounted.length > 0 && (
                    <section className="section" style={{ gap: 24, marginTop: 24 }}>
                        <div className="sec-head">
                            <div>
                                <span className="eyebrow">Скидки</span>
                                <h2 style={{ fontSize: 32 }}>Товары со скидкой</h2>
                            </div>
                        </div>
                        <div className="grid-p">
                            {discounted.map(p => <ProductCart key={p.id} item={p} />)}
                        </div>
                    </section>
                )}
            </div>
        </>
    )
}

export default PromoClient
