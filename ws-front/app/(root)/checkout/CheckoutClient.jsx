"use client"
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { axiosClient, NEXT_PUBLIC_URL } from '@/http/axios'
import { sendLead } from '@/lib/lead'
import { usePromoStore } from '@/components/store/use-promo'
import PromoBox from '@/components/shared/promo-box'
import { useProductStore } from '@/components/store/use-product'
import { useServicesStore } from '@/components/store/use-services'
import ConsentBox from '@/components/shared/consent-box'
import SvcList from '@/components/shared/svc-list'
import { svcPrice } from '@/lib/services-data'
import { dlvCost } from '@/lib/site-services'
import { useSvcList, useDlvMap } from '@/lib/use-site-lists'
import { linePrice, rub, lineLabel, lineImage, deviceSum, isPhoneOrTablet, servicesFor } from '@/lib/cart-utils'
import { reachMetrikaGoal, ecom, ecomLine } from "@/components/helpers/metrika"
import { halvaMonthly, payMethod, payPrice } from '@/lib/pricing'
import usePayConfig from '@/lib/use-pay-config'
import { refreshCartLines } from '@/lib/refresh-cart'
import { cleanTitle } from '@/lib/titles'

const PIN = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></svg>
)
const WRENCH = (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.4-.6-.6-2.4z" /></svg>
)
const CHECK = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
)
const X = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)
const MAPURL = 'https://yandex.ru/maps/2/saint-petersburg/?pt=30.391443,59.861169&z=17&l=map'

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

const CheckoutClient = () => {
    const { selectedProducts, removeLine, clearAll, replaceLines } = useProductStore()
    const svcSelected = useServicesStore(s => s.selected)
    const toggleSvc = useServicesStore(s => s.toggle)
    const removeSvc = useServicesStore(s => s.remove)
    const applied = usePromoStore(s => s.applied) // the promo code entered in the cart or here
    const clearPromo = usePromoStore(s => s.clear)
    const clearSvc = useServicesStore(s => s.clear)

    const [mounted, setMounted] = useState(false)
    const SVC = useSvcList() // services and delivery ways: the admin's lists («Сервис»), built-in ones until saved
    const DLV = useDlvMap()
    const PAY = usePayConfig() // markups and visibility of payment methods from the admin («Цены и оплата»)
    useEffect(() => { setMounted(true) }, [])

    const [form, setForm] = useState({ name: '', phone: '', email: '', delivery: 'pickup', addr: '', comment: '', pd: false, pay: 'cash' })
    const [priceNote, setPriceNote] = useState('') // «цены обновились» / «товар недоступен» after the cart was re-priced
    const refreshed = useRef(false)
    const [sending, setSending] = useState(false)
    const [done, setDone] = useState(false)
    const [msg, setMsg] = useState('')

    const lines = mounted ? selectedProducts : []
    const total = lines.reduce((a, l) => a + linePrice(l) * (l.count || 0), 0)
    const devTotal = deviceSum(lines)
    const svcList = servicesFor(lines, SVC)
    const chosen = SVC.filter(x => svcSelected[x.k] && (!x.ipad || svcList.includes(x)))
    const svcTotal = chosen.reduce((a, x) => a + svcPrice(x, devTotal), 0)
    const d = DLV[form.delivery] || DLV.pickup
    // goods in the chosen payment method (cash price + markup, one formula: lib/pricing.js); services and delivery are not marked up
    const pm = payMethod(form.pay)
    const goods = payPrice(total, form.pay)
    const promoOff = mounted && applied ? applied.discount : 0
    const payable = goods + svcTotal - promoOff
    const dlvNote = form.delivery === 'pickup' ? '' : `+ доставка ${dlvCost(d)}`

    // Cart prices are saved in the browser and can be stale: re-price the lines from the shop before the order is placed.
    // Returns the result so submit can stop when something changed.
    const refreshPrices = async () => {
        const r = await refreshCartLines(useProductStore.getState().selectedProducts)
        if (r.changes.length) replaceLines(r.lines)
        const parts = []
        if (r.changes.length) parts.push(`Цены обновились: ${r.changes.map(c => `${c.title} ${rub(c.from)} → ${rub(c.to)}`).join('; ')}.`)
        if (r.problems.length) parts.push(`Нет в наличии или без цены: ${r.problems.map(p => p.title).join(', ')}. Уберите из заказа.`)
        setPriceNote(parts.join(' '))
        return r
    }
    useEffect(() => {
        if (!mounted || refreshed.current || !selectedProducts.length) return
        refreshed.current = true
        refreshPrices().catch(() => { })
    }, [mounted, selectedProducts.length]) // eslint-disable-line

    const crumbs = (
        <div className="crumbs">
            <Link href="/">Главная</Link>
            <span>/</span>
            <Link href="/cart">Корзина</Link>
            <span>/</span>
            <span>Оформление</span>
        </div>
    )

    const submit = async (e) => {
        e.preventDefault()
        setMsg('')
        if (!form.name.trim()) { setMsg('Укажите имя'); return }
        if (form.phone.replace(/\D/g, '').length < 11) { setMsg('Укажите телефон полностью'); return }
        if (form.delivery !== 'pickup' && !form.addr.trim()) { setMsg('Укажите адрес доставки'); return }
        if (!form.pd) { setMsg('Нужно согласие на обработку персональных данных'); return }

        const phoneDigits = '+7' + form.phone.replace(/\D/g, '').slice(-10)
        const products = lines.map(item => {
            const isWatch = item.product?.category?.id == 6
            return {
                ...item,
                variantInfo: {
                    memory: isWatch ? null : item.selectedVariant?.memory?.name,
                    color: item.selectedColor?.name,
                    diagonal: isWatch ? item.selectedVariant?.diagonal : null,
                    size: isWatch ? item.selectedVariant?.size : null,
                    simType: item.selectedSimtype?.simType?.name,
                },
            }
        })

        setSending(true)
        try {
            const fresh = await refreshPrices()
            if (fresh.problems.length) { setMsg('Часть товаров недоступна — уберите её из заказа'); return }
            if (fresh.changes.length) { setMsg('Цены на товары обновились. Проверьте итог и подтвердите заказ ещё раз'); return }
            const items = lines.map(l => {
                const label = lineLabel(l)
                return `${cleanTitle(l.product?.title)}${label ? ` (${label})` : ''} — ${l.count} × ${rub(linePrice(l))} = ${rub(linePrice(l) * l.count)}`
            })
            const sum = payable
            const dlvText = form.delivery === 'pickup' ? 'Самовывоз' : `${d.n}: ${form.addr.trim()}`
            const lead = await sendLead('ORDER', [
                ['Клиент', form.name.trim()],
                ['Телефон', phoneDigits],
                ['Email', form.email.trim()],
                ['Получение', dlvText],
                ['Товары', items.join('\n')],
                ['Оплата', `${pm.n}${pm.m ? ` (+${pm.m}% к цене наличными)` : ''}${form.pay === 'halva' ? ` · ${rub(halvaMonthly(total))} × 36` : ''}`],
                ['Услуги', chosen.map(x => `${x.n} — ${svcPrice(x, devTotal) ? rub(svcPrice(x, devTotal)) : 'бесплатно'}`).join('\n')],
                ['Комментарий', form.comment.trim()],
                ['Промокод', applied ? `${applied.code} (−${rub(promoOff)})` : ''],
                ['Итого', `${rub(sum)}${dlvNote ? ` ${dlvNote}` : ''}`],
            ], { name: form.name.trim(), phone: phoneDigits, email: form.email.trim(), consent: form.pd, totalSum: sum, promoCode: applied?.code, address: form.delivery !== 'pickup' ? form.addr.trim() : '', payload: { products, payment: { method: form.pay, label: pm.n }, deltype: form.delivery, services: chosen.map(x => ({ name: x.n, price: svcPrice(x, devTotal) })) } })
            // goal only after the server accepted the order
            reachMetrikaGoal('order_success', { totalPrice: sum, productsCount: lines.length })
            reachMetrikaGoal('order_created', { totalPrice: sum, productsCount: lines.length })
            ecom.purchase(lead?.number || lead?.id || Date.now(), lines.map(ecomLine))
            reachMetrikaGoal('thank_you_order')
            clearPromo() // a code is for one order
            clearAll()
            clearSvc()
            setDone(true)
            window.scrollTo(0, 0)
        } catch (err) {
            console.error(err)
            const serverMsg = err?.response?.status === 400 && typeof err.response.data?.message === 'string' ? err.response.data.message : ''
            setMsg(serverMsg || 'Не удалось отправить заказ. Попробуйте ещё раз или позвоните нам.')
            toast.error('Ошибка при отправке заказа')
        } finally {
            setSending(false)
        }
    }

    if (done) {
        return (
            <>
                <section className="page-head"><div className="wrap">{crumbs}<h1>Заказ оформлен</h1></div></section>
                <div className="wrap page-body">
                    <div className="done">
                        <span className="ok">{CHECK}</span>
                        <h2>Спасибо! Заказ принят</h2>
                        <p>Менеджер перезвонит для подтверждения наличия, времени и адреса.</p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                            <Link href="/catalog" className="btn btn-ink">Вернуться в каталог</Link>
                        </div>
                    </div>
                </div>
            </>
        )
    }

    if (mounted && !lines.length) {
        return (
            <>
                <section className="page-head"><div className="wrap">{crumbs}<h1>Корзина</h1></div></section>
                <div className="wrap page-body">
                    <div className="empty">
                        <h3>В корзине пока пусто</h3>
                        <p>Добавьте товары из каталога, чтобы оформить заказ.</p>
                        <Link href="/catalog" className="btn btn-accent">Перейти в каталог</Link>
                    </div>
                </div>
            </>
        )
    }

    const showServices = lines.some(isPhoneOrTablet)
    const sec = 4 // numbered sections: 1 Контакты, 2 Получение, 3 Оплата, 4 Комментарий

    return (
        <>
            <section className="page-head"><div className="wrap">{crumbs}<h1>Оформление заказа</h1></div></section>

            <div className="wrap page-body">
                <form className="co" onSubmit={submit} noValidate>
                    <div className="co-main">
                        <section className="co-sec">
                            <h2><span>1</span>Контакты</h2>
                            <div className="mf-row">
                                <label className="field" htmlFor="on">Имя
                                    <input id="on" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Как к вам обращаться" />
                                </label>
                                <label className="field" htmlFor="op">Телефон
                                    <input id="op" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })} maxLength={18} required placeholder="+7 (___) ___-__-__" />
                                </label>
                            </div>
                            <label className="field" htmlFor="oe"><span>Email <small>— необязательно, пришлём чек</small></span>
                                <input id="oe" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="mail@example.ru" />
                            </label>
                        </section>

                        <section className="co-sec">
                            <h2><span>2</span>Получение</h2>
                            <div className="dlv-opts" role="radiogroup" aria-label="Способ получения">
                                {Object.keys(DLV).map(k => {
                                    const x = DLV[k], on = form.delivery === k
                                    return (
                                        <button key={k} type="button" className={`dopt${on ? ' on' : ''}`} role="radio" aria-checked={on} onClick={() => setForm({ ...form, delivery: k })}>
                                            <b>{x.n}</b>
                                            <small>{x.d}</small>
                                            <span>{x.tariff ? 'по тарифу' : (x.c ? `${x.from === false ? '' : 'от '}${rub(x.c)}` : '0 ₽')}</span>
                                        </button>
                                    )
                                })}
                            </div>
                            {form.delivery === 'pickup' ? (
                                <a className="addr-link dark" href={MAPURL} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>{PIN}Бухарестская 94к1, м. Проспект Славы — заказ будет готов сегодня</a>
                            ) : (
                                <label className="field" htmlFor="oa">{form.delivery === 'russia' ? 'Город и адрес или пункт СДЭК' : 'Адрес доставки'}
                                    <input id="oa" value={form.addr} onChange={(e) => setForm({ ...form, addr: e.target.value })} required placeholder={form.delivery === 'russia' ? 'Москва, ПВЗ СДЭК на Тверской 1' : 'Улица, дом, квартира'} />
                                </label>
                            )}
                        </section>

                        <section className="co-sec">
                            <h2><span>3</span>Оплата</h2>
                            <div className="dlv-opts" role="radiogroup" aria-label="Способ оплаты">
                                {PAY.map(o => {
                                    const on = form.pay === o.k
                                    return (
                                        <button key={o.k} type="button" className={`dopt${on ? ' on' : ''}`} role="radio" aria-checked={on} onClick={() => setForm({ ...form, pay: o.k })}>
                                            <b>{o.n}</b>
                                            <small>{o.m ? `+${o.m}% к цене наличными` : 'цена без наценки'}</small>
                                            <span>{o.k === 'halva' ? `${rub(halvaMonthly(total))} × 36` : rub(payPrice(total, o.k))}</span>
                                        </button>
                                    )
                                })}
                            </div>
                            {form.pay === 'halva' && <p className="muted" style={{ margin: 0, fontSize: 14 }}>Рассрочка 0-0-36 без первого взноса. Цена в рассрочку — как при оплате картой.</p>}
                        </section>

                        {showServices && (
                            <section className="co-sec">
                                <h2><span>{WRENCH}</span>Настроим устройство для вас</h2>
                                <p className="muted" style={{ margin: 0 }}>Необязательно. Сделаем до выдачи или до отправки курьером.</p>
                                <SvcList list={svcList} deviceTotal={devTotal} selected={svcSelected} onToggle={toggleSvc} compact />
                            </section>
                        )}

                        <section className="co-sec">
                            <h2><span>{sec}</span>Комментарий</h2>
                            <label className="field" htmlFor="oc"><span className="sr">Комментарий к заказу</span>
                                <textarea id="oc" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Удобное время звонка, подъезд, этаж" />
                            </label>
                        </section>
                    </div>

                    <aside className="summary co-sum">
                        <b style={{ fontSize: 22, letterSpacing: '-.02em' }}>Ваш заказ</b>
                        <div className="co-items">
                            {lines.map((l, i) => {
                                const img = lineImage(l)
                                return (
                                    <div className="co-it" key={`${l.product?.id}-${l.selectedVariant?.id}-${l.selectedSimtype?.simTypeId}-${i}`}>
                                        <span className="th">{img && <img src={img.startsWith('http') ? img : `${NEXT_PUBLIC_URL}/${img.replace(/^\//, '')}`} alt="" style={{ mixBlendMode: 'multiply' }} />}</span>
                                        <span className="mid"><b>{cleanTitle(l.product?.title)}</b><small>{lineLabel(l)}{l.count > 1 ? ` · ${l.count} шт.` : ''}</small></span>
                                        <span className="pp">{rub(linePrice(l) * l.count)}</span>
                                        <button type="button" className="co-rm" onClick={() => removeLine(i)} aria-label={`Убрать из заказа: ${l.product?.title}`} title="Убрать из заказа">{X}</button>
                                    </div>
                                )
                            })}
                        </div>
                        <Link href="/cart" className="link-u" style={{ alignSelf: 'flex-start', fontSize: 14 }}>Изменить состав</Link>
                        {priceNote && <span className="fine" role="status" style={{ color: '#B3261E' }}>{priceNote}</span>}

                        <div className="sum-row" style={{ color: 'var(--muted)' }}><span>Товары (наличными)</span><span>{rub(total)}</span></div>
                        {pm.m > 0 && <div className="sum-row" style={{ color: 'var(--muted)' }}><span>{pm.n}: +{pm.m}%</span><span>+{rub(goods - total)}</span></div>}
                        {promoOff > 0 && <div className="sum-row" style={{ color: 'var(--muted)' }}><span>Промокод {applied?.code}</span><span>−{rub(promoOff)}</span></div>}
                        {chosen.map(x => (
                            <div className="sum-row svc-row" style={{ color: 'var(--muted)' }} key={x.k}>
                                <span>{x.n}</span>
                                <span>
                                    {svcPrice(x, devTotal) ? rub(svcPrice(x, devTotal)) : '0 ₽'}
                                    <button type="button" className="co-rm" onClick={() => removeSvc(x.k)} aria-label={`Убрать услугу: ${x.n}`} title="Убрать услугу">{X}</button>
                                </span>
                            </div>
                        ))}
                        <div className="sum-row" style={{ color: 'var(--muted)' }}><span>{d.n}</span><span>{dlvCost(d)}</span></div>
                        <PromoBox sum={goods} />
                        <div className="sum-row" style={{ alignItems: 'baseline', borderTop: '1px solid var(--line)', paddingTop: 14 }}>
                            <span>Итого</span>
                            <span className="sum-total">{rub(payable)}</span>
                        </div>
                        {dlvNote && <span className="fine" style={{ textAlign: 'right' }}>{dlvNote} — не входит в итог</span>}
                        {form.pay === 'halva' && <span className="fine" style={{ textAlign: 'right' }}>или {rub(halvaMonthly(total))}/мес × 36 с Халвой</span>}
                        <p className="price-note" style={{ margin: 0 }}>*Цены указаны с учетом скидки за наличный расчет. Стоимость товара может меняться в течение дня — актуальную информацию уточняйте у менеджеров перед оформлением заказа.</p>
                        <ConsentBox id="pd-order" checked={form.pd} onChange={(v) => setForm({ ...form, pd: v })} />
                        <button className="btn btn-accent" type="submit" disabled={sending}>{sending ? 'Отправляем…' : 'Подтвердить заказ'}</button>
                        <span className="fine" role="status" style={{ color: '#B3261E' }}>{msg}</span>
                    </aside>
                </form>
            </div>
        </>
    )
}

export default CheckoutClient
