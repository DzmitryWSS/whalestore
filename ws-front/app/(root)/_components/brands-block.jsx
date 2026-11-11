"use client"
import React from 'react'
import Link from 'next/link'

const items = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'товар' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? 'товара' : 'товаров'}`

// "Смартфоны по брендам": brands and card counts come from the real smartphone catalog (v2.html derives them from its feed)
export default function BrandsBlock({ brands = [] }) {
    if (!brands.length) return null

    return (
        <section className="section">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">Бренды</span>
                    <h2>Смартфоны по брендам</h2>
                </div>
            </div>
            <div className="brands">
                {brands.map((b) => (
                    <Link key={b.name} href={`/catalog?cat=smartfony&brand=${encodeURIComponent(b.name)}`} className="brand-t">
                        <b>{b.name}</b>
                        <span>{items(b.count)}</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M7 17L17 7M9 7h8v8" />
                        </svg>
                    </Link>
                ))}
            </div>
        </section>
    )
}
