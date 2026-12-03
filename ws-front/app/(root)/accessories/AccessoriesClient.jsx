"use client"
import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import ProductCardV2 from '@/components/shared/product-card-v2'
import { ASUB, staticWithout, phoneKeyOf, subOf } from '@/lib/accessories-data'
import { inSubgroup } from '@/lib/sections'
import { useAccKinds, usePhones } from '@/lib/use-acc-config'

function plural(n, forms) {
    const mod10 = n % 10, mod100 = n % 100
    if (mod100 >= 11 && mod100 <= 19) return forms[2]
    if (mod10 === 1) return forms[0]
    if (mod10 >= 2 && mod10 <= 4) return forms[1]
    return forms[2]
}

const AccessoriesClient = ({ products = [], statics = [], section = null, initialSub = '' }) => {
    const PHONES = usePhones()
    const allKinds = useAccKinds()
    const [kind, setKind] = useState('')
    const [fit, setFit] = useState('')
    const [sub, setSub] = useState(initialSub)
    // tabs set in the admin («Разделы и подгруппы»); without them the built-in types are used
    const tabs = section?.subgroups?.length ? section.subgroups : null
    const title = section?.name || 'Аксессуары'
    const activeTab = tabs?.find(t => t.slug === sub) || null
    // the tab is part of the address (/accessories/<tab>): only the address changes, the products are already here
    const pickSub = (v) => {
        setSub(v)
        setKind('')
        window.history.replaceState(null, '', `/accessories${v && tabs ? `/${v}` : ''}`)
    }

    // real products first, then the ready-made v2 set (cases, glasses, chargers…)
    const all = useMemo(() => [...products, ...staticWithout(products, statics)], [products, statics])
    const subs = useMemo(() => Object.keys(ASUB).filter(k => k !== 'audio' && all.some(p => subOf(p) === k)), [all])
    // left panel: price, brand, hits (the type is the chips above)
    const [pMin, setPMin] = useState('')
    const [pMax, setPMax] = useState('')
    const [brands, setBrands] = useState([])
    const [hitsOnly, setHitsOnly] = useState(false)
    const brandOf = (p) => (typeof p.brand === 'object' ? p.brand?.name : p.brand) || ''
    const priceOf = (p) => Number(p.variants?.[0]?.price ?? p.price) || 0
    const allBrands = useMemo(() => [...new Set(all.map(brandOf).filter(Boolean))].sort(), [all])
    const filtersOn = !!(pMin || pMax || brands.length || hitsOnly || kind)
    const resetFilters = () => { setKind(''); setPMin(''); setPMax(''); setBrands([]); setHitsOnly(false) }
    // the type the open tab stands for (a tab «Чехлы» → case); kinds belong to a type
    const curType = tabs ? Object.keys(ASUB).find(k => ASUB[k].toLowerCase() === (activeTab?.name || '').toLowerCase()) : sub
    const kinds = useMemo(() => allKinds.filter(k => k.sub === curType && all.some(p => p._kind === k.id)), [allKinds, curType, all])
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
        if (kind && p._kind !== kind) return false
        const price = priceOf(p)
        if (pMin && price < Number(pMin)) return false
        if (pMax && price > Number(pMax)) return false
        if (brands.length && !brands.includes(brandOf(p))) return false
        if (hitsOnly && !p.isHit) return false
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

                {kinds.length > 0 && (
                    <div className="kind-tiles" role="group" aria-label="Вид">
                        <button type="button" className="kind-t" aria-pressed={!kind} onClick={() => setKind('')}>Все виды</button>
                        {kinds.map(k => (
                            <button key={k.id} type="button" className="kind-t" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
                                {k.name}<small>{all.filter(p => p._kind === k.id).length}</small>
                            </button>
                        ))}
                    </div>
                )}

                {fit && (
                    <p className="muted" style={{ margin: 0 }}>Подходит к <b style={{ color: 'var(--ink)' }}>{fitName}</b>: {list.length} {plural(list.length, ['товар', 'товара', 'товаров'])}</p>
                )}

                <div className="acc-layout">
                <aside className="acc-filters">
                    <details open className="acc-fd">
                        <summary>Фильтры{filtersOn ? ' · активны' : ''}</summary>
                        <div className="acc-fg"><b>Цена, ₽</b>
                            <div className="acc-price">
                                <input type="number" inputMode="numeric" min="0" placeholder="от" value={pMin} onChange={e => setPMin(e.target.value)} aria-label="Цена от" />
                                <input type="number" inputMode="numeric" min="0" placeholder="до" value={pMax} onChange={e => setPMax(e.target.value)} aria-label="Цена до" />
                            </div>
                        </div>
                        <div className="acc-fg"><b>Тип</b>
                            {(tabs ? tabs.map(t => [t.slug, t.name]) : subs.map(k => [k, ASUB[k]])).map(([k, n]) => (
                                <label key={k}><input type="radio" name="acc-type" checked={sub === k} onChange={() => pickSub(k)} /> {n}</label>
                            ))}
                            <label><input type="radio" name="acc-type" checked={!sub} onChange={() => pickSub('')} /> {(tabs && section.allLabel) || 'Все'}</label>
                        </div>
                        {kinds.length > 0 && (
                            <div className="acc-fg"><b>Вид</b>
                                <label><input type="radio" name="acc-kind" checked={!kind} onChange={() => setKind('')} /> Все</label>
                                {kinds.map(k => <label key={k.id}><input type="radio" name="acc-kind" checked={kind === k.id} onChange={() => setKind(k.id)} /> {k.name}</label>)}
                            </div>
                        )}
                        {allBrands.length > 1 && (
                            <div className="acc-fg"><b>Бренд</b>
                                {allBrands.map(b => (
                                    <label key={b}><input type="checkbox" checked={brands.includes(b)} onChange={e => setBrands(v => e.target.checked ? [...v, b] : v.filter(x => x !== b))} /> {b}</label>
                                ))}
                            </div>
                        )}
                        <div className="acc-fg"><label><input type="checkbox" checked={hitsOnly} onChange={e => setHitsOnly(e.target.checked)} /> <b>Только хиты</b></label></div>
                        {filtersOn && <button type="button" className="btn btn-line" onClick={resetFilters}>Сбросить</button>}
                    </details>
                </aside>
                <div className="acc-res">
                {list.length ? (
                    <div className="grid-p">
                        {list.map(p => <ProductCardV2 key={p.id} product={p} />)}
                    </div>
                ) : (
                    <div className="empty">
                        <h3>Ничего не нашли</h3>
                        <p>Попробуйте другой тип аксессуара или модель.</p>
                        <button className="btn btn-ink" type="button" onClick={() => { setFit(''); pickSub(''); resetFilters() }}>Показать все</button>
                    </div>
                )}
                </div>
                </div>
            </div>
        </>
    )
}

export default AccessoriesClient
