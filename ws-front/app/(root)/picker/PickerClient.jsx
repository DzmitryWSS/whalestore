"use client"
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { axiosClient } from '@/http/axios'
import { flattenProductsAll } from '@/components/helpers/helpers'
import ProductCart from '@/components/shared/product-cart'
import { useHelp } from '@/components/store/use-help'
import { payPrice, halvaMonthly } from '@/lib/pricing'

const rub = (n) => `${Number(n).toLocaleString('ru-RU')} ₽`

function plural(n, forms) {
    const mod10 = n % 10, mod100 = n % 100
    if (mod100 >= 11 && mod100 <= 19) return forms[2]
    if (mod10 === 1) return forms[0]
    if (mod10 >= 2 && mod10 <= 4) return forms[1]
    return forms[2]
}

const PKCAT = [['smartfony', 'Смартфон'], ['planshety', 'Планшет'], ['naushniki', 'Наушники'], ['aksessuary', 'Аксессуары'], ['all', 'Любая техника']]
// "Камера" from v2.html is not offered: product data has no camera specs
const PKPRIO = [['bat', 'Автономность'], ['mem', 'Много памяти'], ['small', 'Компактный'], ['big', 'Большой экран'], ['new', 'Новинка']]

// card price: this variant's SIM price (flattened cards hold exactly one variant + SIM)
const priceOf = (item) => {
    const v = item.variants?.[0]
    if (!v || v.isAvailable === false) return 0
    const sim = v.simTypes?.[0]
    if (sim && Number(sim.price) > 0) return Number(sim.price)
    return Number(v.price) > 0 ? Number(v.price) : 0
}
const monthly = halvaMonthly

const memGb = (item) => {
    const s = item.variants?.[0]?.memory?.name || ''
    const n = parseInt(s, 10)
    if (!n) return 0
    return /тб|tb/i.test(s) ? n * 1024 : n
}
const batMah = (item) => {
    const n = parseInt(String(item.akb || '').replace(/\D/g, ''), 10)
    return n >= 500 ? n : 0
}
const diag = (item) => {
    const d = parseFloat(String(item.diagonal || '').replace(',', '.'))
    return d > 3 && d < 20 ? d : 0
}
const memLabel = (item) => {
    const g = memGb(item)
    return g ? (g >= 1024 ? `${g / 1024} ТБ` : `${g} ГБ`) : ''
}

const SWAP = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13l-3-3M20 15H7l3 3" /></svg>
)

const PickerClient = () => {
    const sp = useSearchParams()
    const { setOpen: setHelpOpen } = useHelp()

    const startCat = PKCAT.some(c => c[0] === sp.get('cat')) ? sp.get('cat') : 'smartfony'
    const startBudget = parseInt((sp.get('budget') || '').replace(/\D/g, ''), 10) || 70000

    const [cat, setCat] = useState(startCat)
    const [budget, setBudget] = useState(startBudget)
    const [pay, setPay] = useState('cash')
    const [prio, setPrio] = useState({})

    const [products, setProducts] = useState(null)

    useEffect(() => {
        let alive = true
        Promise.all([
            axiosClient.get('/category').catch(() => ({ data: [] })),
            axiosClient.get('/product/all/1/100000').catch(() => ({ data: { data: [] } })),
        ]).then(([c, p]) => {
            if (!alive) return
            const catMap = new Map((c.data || []).map(x => [x.id, x]))
            setProducts((p.data?.data || []).map(x => ({ ...x, category: catMap.get(x.categoryId) || x.category || null })))
        })
        return () => { alive = false }
    }, [])

    const results = useMemo(() => {
        if (!products) return null
        // like v2.html: used devices only show up under "Любая техника"
        const isUsed = (p) => !!p.isBt || /б\/у/i.test(p.title || '')
        const base = products.filter(p => cat === 'all' ? true : (p.category?.slug === cat && !isUsed(p)))
        const all = flattenProductsAll(base)

        const score = (x) => {
            let s = 0
            if (prio.bat) s += batMah(x) / 700
            if (prio.mem) s += Math.log2((memGb(x) || 64) / 64) * 1.5
            if (prio.small) s += diag(x) ? (7 - diag(x)) * 4 : 0
            if (prio.big) s += diag(x) ? (diag(x) - 6) * 5 : 0
            if (prio.new) s += x.isNew ? 4 : 0
            return s
        }

        const byModel = {}, over = {}
        all.forEach(x => {
            const price = priceOf(x)
            if (!price) return
            const e = payPrice(price, pay)
            const rec = { x, price, eff: e, sc: score(x) }
            if (e <= budget) {
                const b = byModel[x.id]
                if (!b || rec.sc > b.sc || (rec.sc === b.sc && rec.price > b.price)) byModel[x.id] = rec
            } else if (e <= budget * 1.15) {
                const o = over[x.id]
                if (!o || rec.price < o.price) over[x.id] = rec
            }
        })

        const hasPrio = Object.keys(prio).some(k => prio[k])
        const inB = Object.values(byModel).sort((a, b) => hasPrio ? (b.sc - a.sc) || (b.price - a.price) : (b.price - a.price))
        const ov = Object.keys(over).filter(id => !byModel[id]).map(id => over[id]).sort((a, b) => a.eff - b.eff)
        return { inB, over: ov }
    }, [products, cat, budget, pay, prio])

    const reasons = (x) => {
        const r = []
        if (prio.bat && batMah(x)) r.push(`Аккумулятор ${batMah(x).toLocaleString('ru-RU')} мА·ч`)
        if (prio.mem && memLabel(x)) r.push(`${memLabel(x)} памяти`)
        if ((prio.small || prio.big) && diag(x)) r.push(`Экран ${String(diag(x)).replace('.', ',')}″`)
        if (prio.new && x.isNew) r.push('Новинка')
        return r.slice(0, 2)
    }

    const item = (rec, over) => {
        const diff = over ? rec.eff - budget : budget - rec.eff
        const rs = reasons(rec.x)
        const v = rec.x.variants[0]
        const sim = v.simTypes?.[0]
        return (
            <div className="pk-item" key={`${rec.x.id}-${v.id}-${sim?.simTypeId || ''}`}>
                {over
                    ? <span className="pk-tag over">+{rub(diff)} к бюджету</span>
                    : <span className="pk-tag">В бюджете{diff > 0 ? ` · ещё ${rub(diff)}` : ''}</span>}
                {rs.length > 0 && <span className="pk-why">{rs.join(' · ')}</span>}
                {pay !== 'cash' && <span className="pk-eff">Итого картой: {rub(rec.eff)}</span>}
                <ProductCart item={rec.x} />
            </div>
        )
    }

    const setBudgetFrom = (val) => {
        const n = parseInt(String(val).replace(/\D/g, ''), 10)
        setBudget(Number.isFinite(n) ? n : 0)
    }

    return (
        <>
            <section className="page-head">
                <div className="wrap">
                    <div className="crumbs">
                        <Link href="/">Главная</Link>
                        <span>/</span>
                        <span>Подбор</span>
                    </div>
                    <h1>Подбор по бюджету</h1>
                    <p style={{ margin: 0, color: 'var(--ink-soft)', maxWidth: 620 }}>Укажите бюджет и что ищете — покажем всё, что в него помещается, лучшие варианты первыми. С учётом способа оплаты.</p>
                </div>
            </section>

            <div className="wrap page-body">
                <div className="pk-layout">
                    <aside className="pk-side">
                        <form className="pk-form" onSubmit={(e) => e.preventDefault()} noValidate>
                            <div className="pk-row">
                                <span className="pk-l">Что ищете</span>
                                <div className="pk-chips" role="group" aria-label="Категория">
                                    {PKCAT.map(([k, n]) => (
                                        <button key={k} type="button" className="chip" aria-pressed={cat === k} onClick={() => setCat(k)}>{n}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="pk-row pk-budget">
                                <label className="pk-l" htmlFor="pkb">Ваш бюджет</label>
                                <div className="pk-in">
                                    <input id="pkb" inputMode="numeric" value={budget ? budget.toLocaleString('ru-RU') : ''} onChange={(e) => setBudgetFrom(e.target.value)} autoComplete="off" />
                                    <span>₽</span>
                                </div>
                                <div className="pk-chips">
                                    {[30000, 50000, 80000, 120000].map(v => (
                                        <button key={v} type="button" className="mmb" aria-pressed={budget === v} onClick={() => setBudget(v)}>{v / 1000} тыс.</button>
                                    ))}
                                </div>
                            </div>
                            <div className="pk-row">
                                <span className="pk-l">Как будете платить</span>
                                <div className="seg pk-seg" role="group" aria-label="Оплата">
                                    {[['cash', 'Наличными'], ['card', 'Картой']].map(([k, n]) => (
                                        <button key={k} type="button" aria-pressed={pay === k} onClick={() => setPay(k)}>{n}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="pk-row">
                                <span className="pk-l">Что важно <small>— можно несколько</small></span>
                                <div className="pk-chips">
                                    {PKPRIO.map(([k, n]) => (
                                        <button key={k} type="button" className="chip" aria-pressed={!!prio[k]} onClick={() => setPrio({ ...prio, [k]: !prio[k] })}>{n}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="pk-trade">
                                <span className="ti-ic">{SWAP}</span>
                                <span><b>Есть старый телефон?</b><small>Сдайте его в трейд-ин — стоимость зачтём в покупку, и доплатить придётся меньше.</small></span>
                                <Link href="/trade-in" className="link-u">Оценить</Link>
                            </div>
                        </form>
                    </aside>

                    <div className="pk-main">
                        {!results ? (
                            <p className="muted">Подбираем варианты…</p>
                        ) : (
                            <>
                                <div className="pk-sum">
                                    <b>{results.inB.length ? `${results.inB.length} ${plural(results.inB.length, ['вариант', 'варианта', 'вариантов'])} в ваш бюджет` : 'В этот бюджет ничего не нашлось'}</b>
                                    <span className="muted">до {rub(budget)}{pay === 'card' ? ' при оплате картой' : ' наличными'}</span>
                                </div>

                                {results.inB.length ? (
                                    <div className="grid-p sku-grid pk-grid">{results.inB.map(r => item(r, false))}</div>
                                ) : (
                                    <div className="empty">
                                        <h3>Попробуйте увеличить бюджет</h3>
                                        <p>Или сдайте старый телефон в трейд-ин — его стоимость зачтём в покупку.</p>
                                    </div>
                                )}

                                {results.over.length > 0 && (
                                    <section className="section" style={{ gap: 20, marginTop: 40 }}>
                                        <div className="sec-head">
                                            <div>
                                                <span className="eyebrow">Если добавить немного</span>
                                                <h2 style={{ fontSize: 28 }}>Чуть выше бюджета</h2>
                                            </div>
                                        </div>
                                        <div className="grid-p sku-grid pk-grid">{results.over.slice(0, 8).map(r => item(r, true))}</div>
                                    </section>
                                )}

                                <div className="box" style={{ marginTop: 24, background: 'var(--accent-soft)' }}>
                                    <div className="box-row">
                                        <b>Не уверены, что выбрать?</b>
                                        <button className="link-u" type="button" style={{ color: 'var(--accent-ink)' }} onClick={() => setHelpOpen(true)}>Спросить консультанта</button>
                                    </div>
                                    <span className="muted">Расскажите, для чего нужен телефон, — подскажем лучший вариант в вашем бюджете.</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default PickerClient
