"use client"
import React from 'react'
import Link from 'next/link'
import ProductCardV2 from '@/components/shared/product-card-v2'
import { STATIC_ACC } from '@/lib/accessories-data'

// the four from v2.html: case + glass for the flagship, charger, MagSafe
const V2_IDS = ['acc-case-iphone-17-pro-max', 'acc-glass-iphone-17-pro-max', 'acc-apple-20w', 'acc-magsafe']
const V2_SET = V2_IDS.map(id => STATIC_ACC.find(a => a.id === id)).filter(Boolean)

// "Популярные аксессуары": v2 set + real products of the "Аксессуары" category (loaded in page.js)
export default function AccessoriesBlock({ products = [] }) {
    const list = [...V2_SET, ...products.slice(0, 4)]

    return (
        <section className="section">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">К новому смартфону</span>
                    <h2>Популярные аксессуары</h2>
                </div>
                <Link href="/accessories" className="link-u">Все аксессуары</Link>
            </div>
            <div className="grid-p">
                {list.map(p => <ProductCardV2 key={p.id} product={p} />)}
            </div>
        </section>
    )
}
