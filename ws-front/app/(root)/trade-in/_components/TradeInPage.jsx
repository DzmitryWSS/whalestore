"use client"
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { toast } from 'sonner'
import { axiosClient, NEXT_PUBLIC_URL } from '@/http/axios'
import { useProductStore } from '@/components/store/use-product'
import { formatColorName } from '@/lib/utils'
import ConsentBox from '@/components/shared/consent-box'
import { sendLead } from '@/lib/lead'
import { reachMetrikaGoal } from "@/components/helpers/metrika"
import { payPrice, halvaMonthly } from "@/lib/pricing"
import { formatMemory } from "@/lib/format-spec"
import { cleanTitle } from "@/lib/titles"

// name in the «what to buy» list: without the device-class word some titles start with («Смартфон Samsung …»), so brands sort together
const wantName = (t) => cleanTitle(t).replace(/^(смартфон|планшет|ноутбук)\s+/i, '').trim()

const MAPURL = 'https://yandex.ru/maps/2/saint-petersburg/?pt=30.391443,59.861169&z=17&l=map'

const rub = (n) => `${Number(n).toLocaleString('ru-RU')} ₽`
const payCard = (n) => payPrice(n, 'card') // card / Halva price

// Labels of the device tabs (v2.html): data comes from the Google Sheet, grouped by category id
const TABS = {
    iphone: { n: 'iPhone', l: 'Смартфон' },
    ipad: { n: 'iPad', l: 'Планшет' },
    macbook: { n: 'Mac', l: 'Ноутбук', mlabel: 'Накопитель' },
    watch: { n: 'Watch', l: 'Часы', mlabel: 'Размер корпуса' },
}

const memName = (catId, k) => {
    const s = String(k).trim()
    if (!/^\d+$/.test(s)) return s
    const n = +s
    if (catId === 'watch') return `${n} мм`
    return n >= 1024 ? `${n / 1024} ТБ` : `${n} ГБ`
}

const variantPrice = (v, sim) => {
    if (sim && Number(sim.price) > 0) return Number(sim.price)
    return Number(v?.price) > 0 ? Number(v.price) : 0
}

const cheapestOf = (variants) => {
    let best = null
    for (const v of variants) {
        if (v.isAvailable === false) continue
        const sims = (v.simTypes || []).filter(s => Number(s.price) > 0)
        const sim = sims.length ? sims.reduce((a, b) => (Number(b.price) < Number(a.price) ? b : a)) : null
        const price = variantPrice(v, sim)
        if (price > 0 && (!best || price < best.price)) best = { v, sim, price }
    }
    return best
}

const imgOf = (p, v) => {
    const path = v?.images?.[0]?.path || p?.variants?.find(x => x.images?.length)?.images?.[0]?.path
    return path ? (path.startsWith('http') ? path : `${NEXT_PUBLIC_URL}/${path.replace(/^\//, '')}`) : null
}

const PIN = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></svg>
)
const CHECK = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
)

function formatPhone(val) {
    const input = val.replace(/\D/g, '')
    if (!input) return ''
    if (['7', '8', '9'].includes(input[0])) {
        let num = input
        if (num[0] === '7' || num[0] === '8') num = num.substring(1)
        let f = '+7'
        if (num.length > 0) f += ' (' + num.substring(0, 3)
        if (num.length >= 4) f += ') ' + num.substring(3, 6)
        if (num.length >= 7) f += '-' + num.substring(6, 8)
        if (num.length >= 9) f += '-' + num.substring(8, 10)
        return f
    }
    return '+' + input.substring(0, 15)
}

const TradeInPage = () => {
    const { addProduct, findProductInCart } = useProductStore()

    // ---- trade-in data (Google Sheet via /api/trade-in/data) ----
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [catId, setCatId] = useState(null)
    const [mi, setMi] = useState(0)
    const [mem, setMem] = useState('')

    useEffect(() => {
        axios.get('/api/trade-in/data')
            .then(r => {
                const list = Array.isArray(r.data) ? r.data : []
                setData(list)
                if (list.length) setCatId(list[0].id)
            })
            .catch(() => setError('Не удалось загрузить данные'))
            .finally(() => setLoading(false))
    }, [])

    const cat = data.find(c => c.id === catId) || null
    const models = useMemo(() => (cat?.brands || []).flatMap(b => b.models), [cat])
    const model = models[mi] || null
    const mems = Object.keys(model?.prices || {})
    const memKey = mems.includes(String(mem)) ? String(mem) : mems[0]
    const value = model?.prices?.[memKey] || 0
    const tab = TABS[catId] || { n: cat?.title || '', l: cat?.title || 'Устройство' }

    const pickCat = (id) => { setCatId(id); setMi(0); setMem('') }

    // ---- what to buy (products from the shop API) ----
    const WANT_GROUPS = [[1, 'Смартфоны'], [2, 'Планшеты'], [3, 'Ноутбуки'], [6, 'Смарт-часы']]
    const [products, setProducts] = useState([])
    const [wantId, setWantId] = useState('')
    const [wv, setWv] = useState({ mem: '', color: '', sim: '' })

    useEffect(() => {
        axiosClient.get('/product/all/1/200').then(r => {
            const list = (r.data?.data || []).filter(p =>
                [1, 2, 3, 6].includes(p.categoryId) && !p.isBt && !/б\/у/i.test(p.title || '') && cheapestOf(p.variants || [])
            )
            list.sort((a, b) => a.categoryId - b.categoryId || wantName(a.title).localeCompare(wantName(b.title), 'ru', { numeric: true }))
            setProducts(list)
        }).catch(() => { })
    }, [])

    const want = products.find(p => String(p.id) === String(wantId)) || null

    const pickWant = (id) => {
        setWantId(id)
        const p = products.find(x => String(x.id) === String(id))
        const best = p && cheapestOf(p.variants)
        setWv(best ? { mem: best.v.memory?.name || '', color: String(best.v.color?.id || ''), sim: String(best.sim?.simTypeId || '') } : { mem: '', color: '', sim: '' })
    }

    const wMems = useMemo(() => want ? Array.from(new Set(want.variants.map(v => v.memory?.name).filter(Boolean))) : [], [want])
    const wVariant = useMemo(() => {
        if (!want) return null
        const vs = want.variants
        return vs.find(v => (v.memory?.name || '') === wv.mem && String(v.color?.id || '') === wv.color)
            || vs.find(v => (v.memory?.name || '') === wv.mem && v.isAvailable !== false)
            || vs.find(v => (v.memory?.name || '') === wv.mem)
            || cheapestOf(vs)?.v || vs[0]
    }, [want, wv])
    const wColors = useMemo(() => {
        if (!want) return []
        const map = new Map()
        want.variants.filter(v => (v.memory?.name || '') === (wVariant?.memory?.name || '') && v.color).forEach(v => map.set(v.color.id, v.color))
        return Array.from(map.values())
    }, [want, wVariant])
    const wSims = wVariant?.simTypes || []
    const wSim = wSims.find(s => String(s.simTypeId) === wv.sim) || (wSims.length ? wSims.reduce((a, b) => (Number(a.price) > 0 && Number(a.price) <= Number(b.price || Infinity) ? a : b)) : null)
    const wPrice = want && wVariant ? variantPrice(wVariant, wSim) : 0
    const wInStock = !!wVariant && wVariant.isAvailable !== false && wPrice > 0

    const wLabel = [formatMemory(wVariant?.memory?.name), formatColorName(wVariant?.color?.name), wSim?.simType?.name].filter(Boolean).join(' · ')

    const inCart = want && wVariant ? !!findProductInCart(want.id, wVariant.memoryId, wSim?.simTypeId || wSim?.simType?.id || null, wVariant.diagonal, wVariant.color?.id) : false
    const addWant = () => {
        if (!wInStock) { toast.error('Этого варианта сейчас нет в наличии'); return }
        addProduct(want, wVariant, wVariant.color || null, wSim)
        toast.success('Товар добавлен в корзину')
    }

    // ---- lead form ----
    const [form, setForm] = useState({ cond: 'Как новый', name: '', phone: '', pd: false })
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)
    const [msg, setMsg] = useState('')

    const submit = async (e) => {
        e.preventDefault()
        setMsg('')
        if (!model) { setMsg('Выберите устройство'); return }
        if (!form.name.trim() || !form.phone.trim()) { setMsg('Укажите имя и телефон'); return }
        if (!form.pd) { setMsg('Нужно согласие на обработку персональных данных'); return }
        setSending(true)
        try {
            await sendLead('TRADE', [
                ['Имя', form.name.trim()],
                ['Телефон', form.phone],
                ['Устройство', `${cat.title} · ${model.title}${memName(catId, memKey) ? ` · ${memName(catId, memKey)}` : ''}`],
                ['Состояние', form.cond],
                ['Оценка', value ? rub(value) : 'По запросу'],
                ['Хочет купить', want ? `${want.title} ${wLabel} — ${rub(wPrice)}` : ''],
            ], { name: form.name.trim(), phone: form.phone, consent: form.pd, totalSum: value || undefined })
            reachMetrikaGoal("tradein_calc_success")
            setSent(true)
        } catch (err) {
            console.error(err)
            setMsg('Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.')
        } finally {
            setSending(false)
        }
    }

    const crumbs = (
        <div className="crumbs">
            <Link href="/">Главная</Link>
            <span>/</span>
            <span>Трейд-ин</span>
        </div>
    )

    if (sent) {
        return (
            <>
                <section className="page-head"><div className="wrap">{crumbs}<h1>Заявка отправлена</h1></div></section>
                <div className="wrap page-body">
                    <div className="done">
                        <span className="ok">{CHECK}</span>
                        <h2>Заявка на трейд-ин принята</h2>
                        <p>Менеджер перезвонит с оценкой вашего устройства. Точную стоимость назовём после диагностики в магазине.</p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                            <Link href="/catalog" className="btn btn-ink">Выбрать новую технику</Link>
                            <button className="btn btn-line" type="button" onClick={() => { setSent(false); setForm({ cond: 'Как новый', name: '', phone: '', pd: false }) }}>Новая заявка</button>
                        </div>
                    </div>
                </div>
            </>
        )
    }

    return (
        <>
            <section className="page-head">
                <div className="wrap">
                    {crumbs}
                    <h1>Трейд-ин</h1>
                    <p style={{ margin: 0, color: 'var(--ink-soft)', maxWidth: 560, fontSize: 18, fontWeight: 300 }}>Сдайте старое устройство — его стоимость зачтём в покупку новой техники.</p>
                </div>
            </section>

            <div className="wrap page-body">
                <div className="cart-layout ti-layout">
                    <form className="summary ti-form" style={{ flex: '2 1 520px', position: 'static' }} onSubmit={submit} noValidate>
                        <section className="ti-calc">
                            <h2>Калькулятор трейд-ина</h2>

                            {loading && <p className="muted">Загружаем оценочные цены…</p>}
                            {error && <p style={{ color: '#B3261E', margin: 0 }}>{error}</p>}

                            {!loading && !error && cat && (
                                <>
                                    <div className="seg ti-tabs" role="group" aria-label="Тип устройства">
                                        {data.map(c => (
                                            <button key={c.id} type="button" aria-pressed={catId === c.id} onClick={() => pickCat(c.id)}>
                                                {TABS[c.id]?.n || c.title}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="mf-row">
                                        <label className="field" htmlFor="ti-m">{tab.l}
                                            <select id="ti-m" value={mi} onChange={(e) => { setMi(+e.target.value); setMem('') }}>
                                                {models.map((m, i) => <option key={m.id} value={i}>{m.title}</option>)}
                                            </select>
                                        </label>
                                        <label className="field" htmlFor="ti-mem">{tab.mlabel || 'Объём памяти'}
                                            <select id="ti-mem" value={memKey} onChange={(e) => setMem(e.target.value)}>
                                                {mems.map(k => <option key={k} value={k}>{memName(catId, k)}</option>)}
                                            </select>
                                        </label>
                                    </div>

                                    <div className="ti-want">
                                        <b className="ti-wh">Что хотите купить</b>
                                        <label className="field" htmlFor="ti-w"><span>Модель</span>
                                            <select id="ti-w" value={wantId} onChange={(e) => pickWant(e.target.value)}>
                                                <option value="">Пока не решил</option>
                                                {WANT_GROUPS.map(([id, label]) => {
                                                    const items = products.filter(p => p.categoryId === id)
                                                    return items.length ? <optgroup key={id} label={label}>{items.map(p => <option key={p.id} value={p.id}>{wantName(p.title)}</option>)}</optgroup> : null
                                                })}
                                            </select>
                                        </label>
                                        {want && wVariant && (
                                            <>
                                                <div className="mf-row">
                                                    {wMems.length > 0 && (
                                                        <label className="field" htmlFor="ti-wm">Память
                                                            <select id="ti-wm" value={wVariant.memory?.name || ''} onChange={(e) => setWv({ mem: e.target.value, color: wv.color, sim: '' })}>
                                                                {wMems.map(m => {
                                                                    const c = cheapestOf(want.variants.filter(v => v.memory?.name === m))
                                                                    return <option key={m} value={m}>{m.toUpperCase()}{c ? ` — ${rub(c.price)}` : ' — нет в наличии'}</option>
                                                                })}
                                                            </select>
                                                        </label>
                                                    )}
                                                    {wColors.length > 1 && (
                                                        <label className="field" htmlFor="ti-wc">Цвет
                                                            <select id="ti-wc" value={String(wVariant.color?.id || '')} onChange={(e) => setWv({ mem: wv.mem, color: e.target.value, sim: '' })}>
                                                                {wColors.map(c => <option key={c.id} value={c.id}>{formatColorName(c.name)}</option>)}
                                                            </select>
                                                        </label>
                                                    )}
                                                    {wSims.length > 1 && (
                                                        <label className="field" htmlFor="ti-ws">SIM-карта
                                                            <select id="ti-ws" value={String(wSim?.simTypeId || '')} onChange={(e) => setWv({ ...wv, sim: e.target.value })}>
                                                                {wSims.map(s => <option key={s.simTypeId} value={s.simTypeId}>{s.simType?.name}</option>)}
                                                            </select>
                                                        </label>
                                                    )}
                                                </div>
                                                <div className="ti-pick">
                                                    <span className="ti-pi">{imgOf(want, wVariant) && <img src={imgOf(want, wVariant)} alt="" style={{ mixBlendMode: 'multiply' }} />}</span>
                                                    <span><b>{want.title}</b><small>{wLabel} · {wInStock ? 'в наличии' : 'нет в наличии'}</small></span>
                                                    <b className="ti-pp">{wPrice ? rub(wPrice) : '—'}</b>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="ti-res">
                                        <span className="ti-l">Ваша выгода до*</span>
                                        <b className="ti-big">{rub(value)}</b>
                                        {want && wPrice > 0 ? (
                                            <>
                                                <div className="ti-rows">
                                                    <div><span>{want.title} {formatMemory(wVariant?.memory?.name)}</span><span>{rub(wPrice)}</span></div>
                                                    <div><span>Зачёт {model?.title}</span><span>− {rub(Math.min(value, wPrice))}</span></div>
                                                    <div className="ti-tot"><span>Доплата от</span><b>{rub(Math.max(0, wPrice - value))}</b></div>
                                                </div>
                                                <span className="ti-sm">или {rub(halvaMonthly(Math.max(0, wPrice - value)))}/мес с Халвой 0-0-36 · цена нового устройства при оплате наличными</span>
                                                <button type="button" className="btn btn-white ti-cart" onClick={inCart ? undefined : addWant} disabled={!wInStock && !inCart}>
                                                    {inCart ? <>{CHECK}В корзине</> : <>Добавить {want.title} в корзину</>}
                                                </button>
                                            </>
                                        ) : (
                                            <span className="ti-sm">Выберите, что хотите купить, — посчитаем доплату.</span>
                                        )}
                                        <p className="ti-fn">* Максимально возможная сумма зачёта за ваше устройство по программе трейд-ин. Точную стоимость назовём после диагностики в магазине — она проходит при вас и занимает несколько минут. Менеджер магазина вправе уменьшить стоимость, если есть неустранимые дефекты.</p>
                                    </div>
                                </>
                            )}
                        </section>

                        <div className="ti-contact">
                            <b>Оставьте заявку — перезвоним и подтвердим оценку</b>
                            <div className="mf-row">
                                <label className="field" htmlFor="tc">Состояние
                                    <select id="tc" value={form.cond} onChange={(e) => setForm({ ...form, cond: e.target.value })}>
                                        <option>Как новый</option>
                                        <option>Хорошее, есть следы использования</option>
                                        <option>Есть трещины или сколы</option>
                                        <option>Не включается</option>
                                    </select>
                                </label>
                                <label className="field" htmlFor="tn">Имя
                                    <input id="tn" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Как к вам обращаться" />
                                </label>
                                <label className="field" htmlFor="tp">Телефон
                                    <input id="tp" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })} maxLength={18} required placeholder="+7 (___) ___-__-__" />
                                </label>
                            </div>
                            <ConsentBox id="pd-trade" checked={form.pd} onChange={(v) => setForm({ ...form, pd: v })} />
                            <button className="btn btn-accent" type="submit" style={{ alignSelf: 'flex-start' }} disabled={sending || !model}>{sending ? 'Отправляем…' : 'Оставить заявку'}</button>
                            <span className="fine" role="status" style={{ color: '#B3261E' }}>{msg}</span>
                        </div>
                    </form>

                    <div style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="box" style={{ background: 'var(--ink)', color: '#fff', padding: 28 }}>
                            <b style={{ fontSize: 22, letterSpacing: '-.02em' }}>Как это работает</b>
                            <ol className="steps" style={{ gridTemplateColumns: '1fr', gap: 4 }}>
                                {[['01', 'Рассчитайте выгоду', 'Модель и объём памяти'], ['02', 'Пройдите диагностику', 'Проверим устройство в магазине при вас'], ['03', 'Доплатите разницу', 'И уходите с новой техникой']].map(([n, t, d]) => (
                                    <li key={n} style={{ borderColor: 'var(--ink-line)' }}>
                                        <span className="n" style={{ color: 'var(--sky)' }}>{n}</span>
                                        <b style={{ fontSize: 17 }}>{t}</b>
                                        <span style={{ color: 'var(--ink-muted)' }}>{d}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                        <div className="box ti-addr">
                            <b>Адрес магазина</b>
                            <a className="addr-link dark" href={MAPURL} target="_blank" rel="noopener noreferrer">{PIN}Санкт-Петербург, Бухарестская 94к1, м. Проспект Славы</a>
                            <span style={{ userSelect: 'all', fontWeight: 600 }}>+7 (967) 536-89-03</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default TradeInPage
