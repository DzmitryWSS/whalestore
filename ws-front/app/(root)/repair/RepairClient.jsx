"use client"
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { toast } from 'sonner'
import { axiosClient } from '@/http/axios'
import ConsentBox from '@/components/shared/consent-box'
import { rpSeed, rpArt, RP_DEV, RP_AR } from '@/lib/repair-data'
import { sendLead } from '@/lib/lead'
import { HOURS_INLINE } from '@/lib/site-hours'
import { pickRepair } from '@/lib/repair-source'
import { reachMetrikaGoal } from "@/components/helpers/metrika"

const REPAIR = rpSeed()
const WA = 'https://wa.me/79675368903'
const rub = (n) => `${Number(n).toLocaleString('ru-RU')} ₽`

const ico = (d, size = 18) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const RP_CLOCK = ico(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>)
const RP_SEARCH = ico(<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></>)
const RP_SH = ico(<><path d="M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>)
const WA_I = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.3-4.1A8 8 0 1 1 8.2 18.8z" /><path d="M9.2 8.8c-.3.9.2 2.5 1.6 3.9s3 1.9 3.9 1.6l.7-1.2-1.6-.9-.8.6a3.5 3.5 0 0 1-1.6-1.6l.6-.8-.9-1.6z" fill="currentColor" stroke="none" /></svg>
)
const ARROW = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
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

const RepairClient = ({ setting = null }) => {
    const R = useMemo(() => pickRepair(setting, REPAIR).data, [setting])
    const [dev, setDev] = useState('iphone')
    const [m, setM] = useState('iPhone 15')
    const [wk, setWk] = useState('screen')
    const [q, setQ] = useState('orig')
    const [sideSel, setSideSel] = useState('front')

    // keep model / work valid when the device changes (same rules as v2.html rpState)
    const D = R.dev[dev]
    const model = D.models.includes(m) ? m : D.models[Math.min(3, D.models.length - 1)]
    const w = D.works.find(x => x.k === wk) || D.works[0]
    const side = dev === 'iphone' ? (w.pos ? (w.pos.front ? 'front' : 'back') : sideSel) : 'front'

    const price = (() => {
        let v = (D.prices[model] || {})[w.k] || 0
        if (v && w.q && q === 'copy') v = Math.round((v * R.set.copyPct) / 100 / 100) * 100
        return v
    })()

    const pickSide = (sd) => {
        setSideSel(sd)
        const fw = D.works.find(x => x.pos && x.pos[sd])
        if (fw) setWk(fw.k)
    }

    const pickDev = (d) => { setDev(d); setM(R.dev[d].models[Math.min(3, R.dev[d].models.length - 1)]); setWk(R.dev[d].works[0].k) }
    const pickWork = (k) => {
        setWk(k)
        const nw = D.works.find(x => x.k === k)
        if (dev === 'iphone' && nw?.pos) setSideSel(nw.pos.front ? 'front' : 'back')
    }

    // ---- repair vs trade-in (iPhone only): trade-in sheet + price of a new iPhone ----
    const [tiData, setTiData] = useState(null)
    const [newPhone, setNewPhone] = useState(null)
    useEffect(() => {
        axios.get('/api/trade-in/data').then(r => setTiData(Array.isArray(r.data) ? r.data : [])).catch(() => setTiData([]))
        axiosClient.get('/product/all/1/200').then(r => {
            const list = r.data?.data || []
            for (const name of ['iPhone 17', 'iPhone Air', 'iPhone 17 Pro']) {
                const re = new RegExp(`^${name}(?!\\s+(Pro|Max|Plus|Air|e\\b))(\\s|$)`, 'i')
                const p = list.find(x => x.categoryId === 1 && !x.isBt && re.test((x.title || '').replace(/^Apple\s+/i, '')))
                if (!p) continue
                const prices = (p.variants || []).filter(v => v.isAvailable !== false).flatMap(v => {
                    const sims = (v.simTypes || []).map(s => Number(s.price)).filter(n => n > 0)
                    return sims.length ? sims : (Number(v.price) > 0 ? [Number(v.price)] : [])
                })
                if (prices.length) { setNewPhone({ name, price: Math.min(...prices) }); return }
            }
        }).catch(() => { })
    }, [])

    const vs = useMemo(() => {
        if (dev !== 'iphone' || !price || !tiData || !newPhone) return null
        const phones = tiData.find(c => c.id === 'iphone')
        const row = phones?.brands?.flatMap(b => b.models).find(x => x.title === model)
        if (!row) return null
        const ti = Math.max(...Object.values(row.prices))
        const add = Math.max(0, newPhone.price - ti)
        const max = Math.max(price, ti, add)
        const pc = (v) => Math.max(4, Math.round((v / max) * 100))
        return { ti, add, pc, better: price < ti * 0.3 }
    }, [dev, price, tiData, newPhone, model])

    // ---- booking sheet ----
    const [sheet, setSheet] = useState(false)
    const [done, setDone] = useState(false)
    const [sending, setSending] = useState(false)
    const [msg, setMsg] = useState('')
    const [form, setForm] = useState({ name: '', phone: '', when: 'Сегодня', comment: '', pd: false })

    const openSheet = () => { setMsg(''); setDone(false); setSheet(true) }
    useEffect(() => {
        if (!sheet) return
        const onKey = (e) => { if (e.key === 'Escape') setSheet(false) }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [sheet])

    const summary = `${model} · ${w.n}${w.q ? ` (${q === 'copy' ? 'аналог' : 'оригинал'})` : ''}`

    const submit = async (e) => {
        e.preventDefault()
        setMsg('')
        if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 11) { setMsg('Укажите имя и телефон полностью'); return }
        if (!form.pd) { setMsg('Нужно согласие на обработку персональных данных'); return }
        setSending(true)
        try {
            await sendLead('REPAIR', [
                ['Имя', form.name.trim()],
                ['Телефон', form.phone],
                ['Устройство', model],
                ['Работа', `${w.n}${w.q ? ` (${q === 'copy' ? 'аналог' : 'оригинал'})` : ''}`],
                ['Симптом', w.sym],
                ['Ориентир по цене', price ? rub(price) : ''],
                ['Удобно приехать', form.when],
                ['Комментарий', form.comment],
            ], { name: form.name.trim(), phone: form.phone, consent: form.pd, totalSum: price || undefined })
            reachMetrikaGoal("repair_request_success")
            reachMetrikaGoal("thank_you_request")
            setDone(true)
        } catch (err) {
            console.error(err)
            setMsg('Не удалось отправить заявку. Попробуйте ещё раз или напишите мастеру.')
        } finally {
            setSending(false)
        }
    }

    const hotspots = D.works.filter(x => x.pos && x.pos[side])
    const steps = [
        ['01', 'Диагностика', R.set.diag, 'Проверим устройство при вас и покажем, что сломалось.'],
        ['02', 'Цена до ремонта', 'Фиксируем', 'Называем точную стоимость и не меняем её без вашего согласия.'],
        ['03', 'Ремонт', w.time, 'Срок зависит от работы — он указан для каждой поломки.'],
        ['04', 'Гарантия', R.set.war, 'На выполненную работу и установленные детали.'],
    ]
    const devName = RP_DEV.find(d => d[0] === dev)[1]
    const tableWorks = D.works.filter(x => x.k !== 'power')

    return (
        <>
            <section className="page-head">
                <div className="wrap">
                    <div className="crumbs">
                        <Link href="/">Главная</Link>
                        <span>/</span>
                        <span>Ремонт</span>
                    </div>
                    <h1>Ремонт техники Apple</h1>
                    <p style={{ margin: 0, color: 'var(--ink-soft)', maxWidth: 640 }}>Покажите, что сломалось, — сразу назовём цену и срок. Без звонков и «приезжайте, посмотрим».</p>
                </div>
            </section>

            <div className="wrap page-body">
                <section className="rp">
                    <div className="rp-vis">
                        <div className="rp-tabs" role="group" aria-label="Устройство">
                            {RP_DEV.map(([k, n]) => (
                                <button key={k} type="button" aria-pressed={dev === k} onClick={() => pickDev(k)}>{n}</button>
                            ))}
                        </div>
                        <div className="rp-art-w">
                            <div className="rp-art" data-dev={dev} style={{ aspectRatio: RP_AR[dev] }}>
                                <div dangerouslySetInnerHTML={{ __html: rpArt(dev, side) }} style={{ display: 'contents' }} />
                                {hotspots.map(x => {
                                    const p = x.pos[side]
                                    const on = x.k === w.k
                                    return (
                                        <button key={x.k} type="button" className={`rp-hs${on ? ' on' : ''}`} style={{ left: `${p[0]}%`, top: `${p[1]}%` }} aria-pressed={on} aria-label={x.n} onClick={() => pickWork(x.k)}>
                                            <i></i><span>{x.n}</span>
                                        </button>
                                    )
                                })}
                            </div>
                            {dev === 'iphone' && (
                                <div className="rp-side" role="group" aria-label="Сторона">
                                    <button type="button" aria-pressed={side === 'front'} onClick={() => pickSide('front')}>Спереди</button>
                                    <button type="button" aria-pressed={side === 'back'} onClick={() => pickSide('back')}>Сзади</button>
                                </div>
                            )}
                            <span className="rp-hint">Нажмите на точку там, где сломалось</span>
                        </div>
                    </div>

                    <div className="rp-panel">
                        <label className="field" htmlFor="rp-m">Модель
                            <select id="rp-m" value={model} onChange={(e) => setM(e.target.value)}>
                                {D.models.map(x => <option key={x}>{x}</option>)}
                            </select>
                        </label>
                        <div className="rp-l">
                            <span className="pk-l">Что случилось</span>
                            <div className="rp-chips">
                                {D.works.map(x => (
                                    <button key={x.k} type="button" className="chip" aria-pressed={x.k === w.k} onClick={() => pickWork(x.k)}>{x.n}</button>
                                ))}
                            </div>
                        </div>
                        <div className="rp-res">
                            <span className="rp-kick">{model} · {w.n}</span>
                            <p className="rp-sym">{w.sym}</p>
                            {w.q && (
                                <>
                                    <div className="seg rp-q" role="group" aria-label="Деталь">
                                        <button type="button" style={{ padding: '0 22px', whiteSpace: 'nowrap' }} aria-pressed={q !== 'copy'} onClick={() => setQ('orig')}>Оригинал</button>
                                        <button type="button" style={{ padding: '0 22px', whiteSpace: 'nowrap' }} aria-pressed={q === 'copy'} onClick={() => setQ('copy')}>Аналог</button>
                                    </div>
                                    <small className="muted">{q === 'copy' ? 'Качественная совместимая деталь — дешевле оригинала.' : 'Оригинальная деталь — как с завода.'}</small>
                                </>
                            )}
                            <div className="rp-price">
                                <b>{price ? rub(price) : 'Бесплатно'}</b>
                                <small>{price ? `${w.q ? (q === 'copy' ? 'Аналог: ' : 'Оригинал: ') : ''}ориентировочно, точно — после диагностики` : 'диагностика, затем назовём цену ремонта'}</small>
                            </div>
                            <ul className="rp-meta">
                                <li>{RP_CLOCK}<span><b>{w.time}</b><small>срок ремонта</small></span></li>
                                <li>{RP_SH}<span><b>{R.set.war}</b><small>гарантия на ремонт</small></span></li>
                                <li>{RP_SEARCH}<span><b>{R.set.diag.split(',')[0]}</b><small>диагностика</small></span></li>
                            </ul>
                            <div className="rp-cta">
                                <button type="button" className="btn btn-accent" onClick={openSheet}>Записаться на ремонт</button>
                                <a className="btn btn-line" href={`${WA}?text=${encodeURIComponent(`Здравствуйте! Вопрос по ремонту: ${model}, ${w.n.toLowerCase()}`)}`} target="_blank" rel="noopener noreferrer">{WA_I}Спросить мастера</a>
                            </div>
                        </div>

                        {vs && (
                            <div className="rp-vs">
                                <div className="rp-vs-h">
                                    <b>Ремонт или обмен?</b>
                                    <span className={`pill-v${vs.better ? ' ok' : ''}`}>{vs.better ? 'Ремонт выгоднее' : 'Стоит подумать об обмене'}</span>
                                </div>
                                <div className="rp-bar"><span>Ремонт: {w.n.toLowerCase()}</span><i style={{ width: `${vs.pc(price)}%` }}></i><b>{rub(price)}</b></div>
                                <div className="rp-bar ti"><span>Сдать {model} в трейд-ин</span><i style={{ width: `${vs.pc(vs.ti)}%` }}></i><b>до {rub(vs.ti)}</b></div>
                                <div className="rp-bar nw"><span>Новый {newPhone.name} с доплатой</span><i style={{ width: `${vs.pc(vs.add)}%` }}></i><b>от {rub(vs.add)}</b></div>
                                <p className="rp-vs-n">Оценка трейд-ина — для исправного устройства; с поломкой она ниже, точную назовём после диагностики.</p>
                                <Link href="/trade-in" className="link-u">Рассчитать трейд-ин {ARROW}</Link>
                            </div>
                        )}
                    </div>
                </section>

                <ol className="rp-steps">
                    {steps.map(([n, t, e, d]) => (
                        <li key={n}><span className="n">{n}</span><b>{t}</b><em>{e}</em><span>{d}</span></li>
                    ))}
                </ol>

                <details className="rp-all">
                    <summary>Весь прайс на ремонт {devName}</summary>
                    <div className="tbl-x">
                        <table className="rp-t">
                            <thead>
                                <tr><th>Модель</th>{tableWorks.map(x => <th key={x.k}>{x.n}{x.q && <small style={{ display: 'block', fontWeight: 400 }}>аналог / оригинал</small>}</th>)}</tr>
                            </thead>
                            <tbody>
                                {D.models.map(mm => (
                                    <tr key={mm} className={mm === model ? 'on' : undefined}>
                                        <th scope="row">{mm}</th>
                                        {tableWorks.map(x => {
                                            const v = (D.prices[mm] || {})[x.k]
                                            return <td key={x.k}>{v ? (x.q ? `от ${rub(Math.round((v * R.set.copyPct) / 100 / 100) * 100)} / ${rub(v)}` : `от ${rub(v)}`) : '—'}</td>
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="muted" style={{ fontSize: 13, margin: '8px 0 0' }}>Там, где можно выбрать деталь, указаны две цены: сначала аналог, затем оригинал. {R.set.note}</p>
                </details>
            </div>

            {sheet && (
                <div className="sheet" onClick={(e) => { if (e.target === e.currentTarget) setSheet(false) }}>
                    {done ? (
                        <div className="sh-in so-form" role="dialog" aria-label="Заявка отправлена">
                            <button className="lb-x" type="button" onClick={() => setSheet(false)} aria-label="Закрыть">×</button>
                            <div className="so-ok">
                                <span className="ok">{CHECK}</span>
                                <h3>Вы записаны</h3>
                                <p>Мастер перезвонит, подтвердит время и цену. Приезжайте на Бухарестскую 94к1 — {HOURS_INLINE}.</p>
                            </div>
                            <button className="btn btn-ink" type="button" onClick={() => setSheet(false)}>Хорошо</button>
                        </div>
                    ) : (
                        <form className="sh-in so-form" role="dialog" aria-label="Запись на ремонт" onSubmit={submit} noValidate>
                            <button type="button" className="lb-x" onClick={() => setSheet(false)} aria-label="Закрыть">×</button>
                            <div className="so-hd">
                                <span className="so-ic">{ico(<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.4-.6-.6-2.4z" />, 22)}</span>
                                <span>
                                    <h3>Запись на ремонт</h3>
                                    <small>{summary} · {price ? `ориентир ${rub(price)}` : 'бесплатная диагностика'}</small>
                                </span>
                            </div>
                            <div className="mf-row">
                                <label className="field" htmlFor="rp-nm">Имя
                                    <input id="rp-nm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Как к вам обращаться" />
                                </label>
                                <label className="field" htmlFor="rp-p">Телефон
                                    <input id="rp-p" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })} maxLength={18} required placeholder="+7 (___) ___-__-__" />
                                </label>
                            </div>
                            <label className="field" htmlFor="rp-when">Когда удобно приехать
                                <select id="rp-when" value={form.when} onChange={(e) => setForm({ ...form, when: e.target.value })}>
                                    <option>Сегодня</option>
                                    <option>Завтра</option>
                                    <option>В другой день — согласуем</option>
                                </select>
                            </label>
                            <label className="field" htmlFor="rp-c">Комментарий <small>— по желанию</small>
                                <input id="rp-c" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Например: упал в воду вчера вечером" />
                            </label>
                            <ConsentBox id="pd-repair" checked={form.pd} onChange={(v) => setForm({ ...form, pd: v })} />
                            <button className="btn btn-accent" type="submit" disabled={sending}>{sending ? 'Отправляем…' : 'Записаться'}</button>
                            <span className="fine" role="status" style={{ color: '#B3261E' }}>{msg}</span>
                        </form>
                    )}
                </div>
            )}
        </>
    )
}

export default RepairClient
