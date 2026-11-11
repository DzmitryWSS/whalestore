"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCompareStore } from '../store/use-compare'
import CustomImage from './image'
import { NEXT_PUBLIC_URL } from '@/http/axios'

function plural(n, forms) {
    const mod10 = n % 10, mod100 = n % 100
    if (mod100 >= 11 && mod100 <= 19) return forms[2]
    if (mod10 === 1) return forms[0]
    if (mod10 >= 2 && mod10 <= 4) return forms[1]
    return forms[2]
}

// Floating "Сравнение · N товара" bar from v2.html
const CompareBar = () => {
    const { items, clear } = useCompareStore()
    const pathname = usePathname()
    const [mounted, setMounted] = useState(false)
    useEffect(() => setMounted(true), [])

    const n = items.length
    const hidden = !mounted || !n || pathname === '/compare' || pathname === '/cart'

    useEffect(() => {
        document.body.classList.toggle('has-cmp', !hidden)
        return () => document.body.classList.remove('has-cmp')
    }, [hidden])

    if (hidden) return null

    return (
        <div className="cmpbar" id="cmpbar">
            <div className="cb-th">
                {items.map(p => (
                    <span key={p.key} title={p.title}>
                        {p.image && (
                            <img
                                src={p.image.startsWith('http') ? p.image : `${NEXT_PUBLIC_URL}/${p.image.replace(/^\//, '')}`}
                                alt=""
                                style={{ mixBlendMode: 'multiply' }}
                            />
                        )}
                    </span>
                ))}
            </div>
            <span className="cb-t"><b>Сравнение</b> · {n} {plural(n, ['товар', 'товара', 'товаров'])}{n < 2 ? ' — добавьте ещё один' : ''}</span>
            {n < 2
                ? <button className="btn btn-accent sm" disabled type="button">Сравнить</button>
                : <Link href="/compare" className="btn btn-accent sm">Сравнить</Link>}
            <button className="cb-x" onClick={clear} aria-label="Очистить сравнение" type="button">×</button>
        </div>
    )
}

export default CompareBar
