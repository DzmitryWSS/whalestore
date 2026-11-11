"use client"
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { axiosClient } from '@/http/axios'
import { useFavoritesStore } from '@/components/store/use-favorites'
import ProductCart from '@/components/shared/product-cart'

// Each favorite is one variant (+ SIM). Rebuild a single-variant item for the card.
function toCardItem(product, entry) {
    const variant = (product.variants || []).find(v => v.id === entry.variantId)
    if (!variant) return null
    const sim = (variant.simTypes || []).find(s => s.simTypeId === entry.simTypeId)
    const qs = `?variant=${variant.id}${sim ? `&sim=${sim.simTypeId}` : ''}`
    return {
        ...product,
        slug: `${product.slug}${qs}`,
        variants: [{ ...variant, simTypes: sim ? [sim] : (variant.simTypes?.length ? [variant.simTypes[0]] : []) }],
    }
}

export default function FavoritesList() {
    const items = useFavoritesStore((s) => s.items)
    const [mounted, setMounted] = useState(false)
    const [products, setProducts] = useState({}) // slug -> product (false = failed)

    useEffect(() => setMounted(true), [])

    const slugs = useMemo(() => Array.from(new Set(items.map(i => i.slug))), [items])

    useEffect(() => {
        if (!mounted) return
        const missing = slugs.filter(sl => products[sl] === undefined)
        if (!missing.length) return
        let alive = true
        Promise.all(missing.map(sl =>
            axiosClient.get(`/product/slug/${sl}`).then(r => [sl, r.data]).catch(() => [sl, false])
        )).then(res => {
            if (!alive) return
            setProducts(prev => {
                const next = { ...prev }
                res.forEach(([sl, data]) => { next[sl] = data })
                return next
            })
        })
        return () => { alive = false }
    }, [mounted, slugs, products])

    const cards = items
        .map(e => (products[e.slug] ? { key: e.key, item: toCardItem(products[e.slug], e) } : null))
        .filter(c => c && c.item)

    const loading = mounted && items.length > 0 && slugs.some(sl => products[sl] === undefined)

    return mounted && !items.length ? (
        <div className="empty">
            <h3>Здесь появятся товары, которые вы отметите сердечком</h3>
            <p>Нажмите на сердечко на карточке товара, чтобы сохранить его.</p>
            <Link href="/catalog" className="btn btn-ink">В каталог</Link>
        </div>
    ) : (
        <div className="grid-p sku-grid">
            {cards.map(c => <ProductCart key={c.key} item={c.item} />)}
            {loading && !cards.length && <p className="muted">Загружаем избранное…</p>}
        </div>
    )
}
