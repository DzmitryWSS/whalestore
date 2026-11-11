"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { sendLead } from '@/lib/lead'
import ConsentBox from '@/components/shared/consent-box'
import { reachMetrikaGoal } from "@/components/helpers/metrika"

export default function TradeInBlock() {
    const [model, setModel] = useState('')
    const [category, setCategory] = useState('Смартфон')
    const [phone, setPhone] = useState('')
    const [consent, setConsent] = useState(false) // consent must be given explicitly, as in v2.html

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!model) {
            toast.error('Пожалуйста, укажите модель устройства')
            return
        }
        if (!phone) {
            toast.error('Пожалуйста, укажите номер телефона')
            return
        }
        if (!consent) {
            toast.error('Необходимо согласие на обработку данных')
            return
        }
        try {
            await sendLead('QUICK', [
                ['Тип устройства', category],
                ['Модель', model],
                ['Телефон', phone],
            ], { phone, consent })
            reachMetrikaGoal('tradein_quick_success')
            toast.success('Заявка на оценку принята! Менеджер свяжется с вами.')
            setModel(''); setPhone(''); setConsent(false)
        } catch (err) {
            console.error(err)
            toast.error('Не удалось отправить заявку, попробуйте ещё раз')
        }
    }

    return (
        <section className="section" id="tradein">
            <div className="sec-head">
                <div style={{ maxWidth: '760px' }}>
                    <span className="eyebrow" style={{ color: 'var(--accent-ink)' }}>Трейд-ин</span>
                    <h2 style={{ fontSize: 'clamp(36px,4.6vw,56px)', letterSpacing: '-.045em' }}>Старая техника — в зачёт новой</h2>
                </div>
                <p style={{ margin: 0, maxWidth: '420px', fontSize: '18px', color: 'var(--muted)' }}>
                    Сдайте своё устройство, и его стоимость пойдёт в счёт покупки. Останется доплатить разницу.
                </p>
            </div>

            <div className="ti-grid">
                <div className="ti-card" style={{ background: 'var(--ink)' }}>
                    <svg className="deco" width="260" height="260" viewBox="0 0 24 24" fill="none" stroke="#1F2B42" strokeWidth=".6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 9h13l-3-3M20 15H7l3 3" />
                    </svg>
                    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <span className="tag" style={{ background: 'var(--accent)' }}>Трейд-ин</span>
                        <h3>Обменяйте старое на новое</h3>
                        <p style={{ color: 'var(--muted)', fontWeight: 300 }}>Зачтём стоимость вашего устройства в покупку. Доплата минимальная.</p>
                    </div>
                    <Link
                        href="/trade-in"
                        className="btn btn-white"
                        style={{ position: 'relative', alignSelf: 'flex-start' }}
                    >
                        Рассчитать трейд-ин
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </Link>
                </div>

                <div className="ti-card" style={{ background: 'var(--accent)' }}>
                    <svg className="deco" width="260" height="260" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeOpacity=".18" strokeWidth=".6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M8 2.5h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z" />
                    </svg>
                    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <span className="tag" style={{ background: 'var(--ink)' }}>Что можно сдать</span>
                        <h3>Смартфоны, ноутбуки, планшеты и часы</h3>
                        <p>Принимаем технику Apple, Samsung, Google, Xiaomi и других брендов. Оценим в магазине при вас.</p>
                    </div>
                    <Link
                        href="/trade-in"
                        className="btn btn-ink"
                        style={{ position: 'relative', alignSelf: 'flex-start' }}
                    >
                        Оставить заявку
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </Link>
                </div>
            </div>

            <form className="quick" onSubmit={handleSubmit} noValidate>
                <div className="ttl" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <b style={{ fontSize: '20px', fontWeight: 600, letterSpacing: '-.02em' }}>Быстрая оценка</b>
                    <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Перезвоним и назовём цену</span>
                </div>
                <label className="field" htmlFor="qm">
                    Модель устройства
                    <input
                        id="qm"
                        name="model"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        required
                        placeholder="Например, iPhone 14 Pro 256 ГБ"
                    />
                </label>
                <label className="field" htmlFor="qw" style={{ flex: '0 1 180px' }}>
                    Устройство
                    <select
                        id="qw"
                        name="what"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option>Смартфон</option>
                        <option>Ноутбук</option>
                        <option>Планшет</option>
                        <option>Смарт-часы</option>
                    </select>
                </label>
                <label className="field" htmlFor="qp">
                    Телефон для связи
                    <input
                        id="qp"
                        name="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        placeholder="+7 (___) ___-__-__"
                    />
                </label>
                <ConsentBox id="pd-quick" checked={consent} onChange={setConsent} />
                <button className="btn btn-ink" type="submit">Узнать цену</button>
            </form>

            <ol className="flow">
                <li>
                    <span className="flow-top">
                        <span className="flow-ic">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="5" y="3" width="14" height="18" rx="2" />
                                <path d="M9 8h6M9 12h6M9 16h3" />
                            </svg>
                        </span>
                        <span className="flow-n">Шаг 1</span>
                    </span>
                    <b>Оставьте заявку</b>
                    <span className="flow-d">Модель, память и состояние устройства — на сайте или по телефону</span>
                </li>
                <li>
                    <span className="flow-top">
                        <span className="flow-ic">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
                                <path d="M10.5 12l1.5 1.5 3-3" />
                            </svg>
                        </span>
                        <span className="flow-n">Шаг 2</span>
                    </span>
                    <b>Получите оценку</b>
                    <span className="flow-d">Проверим устройство в магазине при вас и назовём сумму</span>
                </li>
                <li className="flow-last">
                    <span className="flow-top">
                        <span className="flow-ic">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M4 9h13l-3-3M20 15H7l3 3" />
                            </svg>
                        </span>
                        <span className="flow-n">Шаг 3</span>
                    </span>
                    <b>Доплатите разницу</b>
                    <span className="flow-d">Стоимость старого устройства зачтём в покупку — уходите с новой техникой</span>
                </li>
            </ol>
        </section>
    )
}
