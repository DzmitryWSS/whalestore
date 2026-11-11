"use client"
import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import ProductCardV2 from '@/components/shared/product-card-v2'
import { PHONES, ASUB, staticWithout, phoneKeyOf, subOf } from '@/lib/accessories-data'
import { inSubgroup } from '@/lib/sections'

function plural(n, forms) {
    const mod10 = n % 10, mod100 = n % 100
    if (mod100 >= 11 && mod100 <= 19) return forms[2]
    if (mod10 === 1) return forms[0]
    if (mod10 >= 2 && mod10 <= 4) return forms[1]
    return forms[2]
}

const AccessoriesClient = ({ products = [], section = null, initialSub = '' }) => {
    const [fit, setFit] = useState('')
    const [sub, setSub] = useState(initialSub)
    // tabs set in the admin («Разделы и подгруппы»); without them the built-in types are used
    const tabs = section?.subgroups?.length ? section.subgroups : null
    const title = section?.name || 'Аксессуары'
    const activeTab = tabs?.find(t => t.slug === sub) || null
    // the tab is part of the address (/accessories/<tab>): only the address changes, the products are already here
    const pickSub = (v) => {
        setSub(v)
        window.history.replaceState(null, '', `/accessories${v && tabs ? `/${v}` : ''}`)
    }

    // real products first, then the ready-made v2 set (cases, glasses, chargers…)
    const all = useMemo(() => [...products, ...staticWithout(products)], [products])
    const subs = useMemo(() => Object.keys(ASUB).filter(k => all.some(p => subOf(p) === k)), [all])
    const fitName = PHONES.find(x => x[0] === fit)?.[1] || ''

    const list = all.filter(p => {
        if (fit) {
            if (p._static) { if (!p._fits.includes(fit)) return false }
            else {
                const k = phoneKeyOf(p.title)
                if (k && k !== fit) return false
            }
        }
        if (tabs) { if (activeTab && !inSubgroup(p, activeTab, tabs)) return false }
        else if (sub && subOf(p) !== sub) return false
        return true
    })

    return (
        <>
            <section className="page-head">
                <div className="wrap">
                    <div className="crumbs">
                        <Link href="/">Главная</Link>
                        <span>/</span>
                        {activeTab ? <Link href="/accessories">{title}</Link> : <span>{title}</span>}
                        {activeTab && <><span>/</span><span>{activeTab.name}</span></>}
                    </div>
                    <h1>{title}</h1>
                    <p style={{ margin: 0, color: 'var(--ink-soft)', maxWidth: 620 }}>Чехлы, стёкла, зарядки и кабели — подберём к вашему телефону. Стекло наклеим бесплатно при покупке в магазине.</p>
                </div>
            </section>

            <div className="wrap page-body">
                <section className="fit-pick">
                    <b>Для какого телефона?</b>
                    <div className="fit-l" role="group" aria-label="Модель телефона">
                        <button className="chip" type="button" aria-pressed={!fit} onClick={() => setFit('')}>Все модели</button>
                        {PHONES.map(([k, n]) => (
                            <button key={k} className="chip" type="button" aria-pressed={fit === k} onClick={() => setFit(k)}>{n}</button>
                        ))}
                    </div>
                </section>

                <div className="chips" role="group" aria-label="Тип аксессуара">
                    <button className="chip" type="button" aria-pressed={!sub} onClick={() => pickSub('')}>{(tabs && section.allLabel) || 'Все'}</button>
                    {tabs
                        ? tabs.map(t => <button key={t.id} className="chip" type="button" aria-pressed={sub === t.slug} onClick={() => pickSub(t.slug)}>{t.name}</button>)
                        : subs.map(k => <button key={k} className="chip" type="button" aria-pressed={sub === k} onClick={() => pickSub(k)}>{ASUB[k]}</button>)}
                </div>

                {fit && (
                    <p className="muted" style={{ margin: 0 }}>Подходит к <b style={{ color: 'var(--ink)' }}>{fitName}</b>: {list.length} {plural(list.length, ['товар', 'товара', 'товаров'])}</p>
                )}

                {list.length ? (
                    <div className="grid-p">
                        {list.map(p => <ProductCardV2 key={p.id} product={p} />)}
                    </div>
                ) : (
                    <div className="empty">
                        <h3>Ничего не нашли</h3>
                        <p>Попробуйте другой тип аксессуара или модель.</p>
                        <button className="btn btn-ink" type="button" onClick={() => { setFit(''); pickSub('') }}>Показать все</button>
                    </div>
                )}
            </div>
        </>
    )
}

export default AccessoriesClient
