"use client"
import ProductCart from '@/components/shared/product-cart'
import { flattenProductsAll } from '@/components/helpers/helpers'
import React from 'react'
import Link from 'next/link';

const isSmartphone = (p) => {
    if (!p) return false;
    if (p.categoryId === 1 || p.category?.id === 1) return true;
    const catName = p.category?.name || p.category?.slug || '';
    if (/smartfon|смартфон/i.test(catName)) return true;
    if (/iphone|galaxy\s+[szan]|pixel|xiaomi|poco|redmi/i.test(p.title || '')) {
        if (/airpods|watch|case|чехол|стекло|adapter|адаптер|magsafe/i.test(p.title || '')) return false;
        return true;
    }
    return false;
};

export default function NewsSection({ products }) {
    const limit = 4;
    const PER_PRODUCT = 2; // so one product with many colours does not fill the whole row
    // the cards are variants (colour / memory / SIM), as in the catalog — not whole products
    const priceOf = (c) => Number(c.variants?.[0]?.simTypes?.[0]?.price || c.variants?.[0]?.price) || Infinity;
    // one card per colour + memory (the cheaper SIM option), not one per SIM type
    const best = new Map();
    flattenProductsAll((products || []).filter(isSmartphone))
        .filter(c => c.variants?.[0]?.isAvailable !== false)
        .forEach(c => {
            const v = c.variants[0];
            const key = `${c.id}|${v.colorId || v.color?.id}|${v.memoryId || v.memory?.id}`;
            if (!best.has(key) || priceOf(c) < priceOf(best.get(key))) best.set(key, c);
        });
    const seen = {};
    const items = [...best.values()]
        .filter(c => (seen[c.id] = (seen[c.id] || 0) + 1) <= PER_PRODUCT)
        .slice(0, limit);

    return (
        <section className="section">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">Только что приехали</span>
                    <h2>Новинки</h2>
                </div>
                <Link href="/catalog/smartfony" className="link-u">Все смартфоны</Link>
            </div>
            <div className="grid-p">
                {items.map(item => (
                    <ProductCart key={`${item.id}-${item.variants?.[0]?.id}-${item.variants?.[0]?.simTypes?.[0]?.simTypeId || ''}`} item={item} />
                ))}
            </div>
        </section>
    )
}