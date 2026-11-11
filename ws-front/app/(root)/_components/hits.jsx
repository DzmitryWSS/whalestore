"use client"
import ProductCardV2 from '@/components/shared/product-card-v2'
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

const Hits = ({ hits }) => {
    const limit = 8;
    const items = (hits || []).filter(isSmartphone).slice(0, limit);

    return (
        <section className="section">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">Выбор покупателей</span>
                    <h2>Хиты продаж</h2>
                </div>
                <Link href="/catalog" className="link-u">Весь каталог</Link>
            </div>
            <div className="grid-p">
                {items.map((item, index) => (
                    <ProductCardV2 key={item.id || index} product={item} />
                ))}
            </div>
        </section>
    )
}

export default Hits