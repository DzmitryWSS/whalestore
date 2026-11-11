"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Picker() {
    const router = useRouter()
    const [category, setCategory] = useState('smartfony')
    const [budget, setBudget] = useState('70 000')

    const categories = [
        { id: 'smartfony', name: 'Смартфон' },
        { id: 'planshety', name: 'Планшет' },
        { id: 'naushniki', name: 'Наушники' },
        { id: 'aksessuary', name: 'Аксессуары' },
        { id: 'all', name: 'Любая техника' }
    ]

    const presets = [
        { label: '30 тыс.', value: '30 000' },
        { label: '50 тыс.', value: '50 000' },
        { label: '80 тыс.', value: '80 000' },
        { label: '120 тыс.', value: '120 000' }
    ]

    const handleSubmit = (e) => {
        e.preventDefault()
        const num = budget.replace(/\s+/g, '')
        router.push(`/picker?cat=${category}&budget=${num}`)
    }

    return (
        <section className="pk-home" id="picker">
            <div className="pk-h-copy">
                <span className="eyebrow" style={{ color: 'var(--sky)' }}>Подбор по бюджету</span>
                <h2>Скажите бюджет —<br />подберём технику</h2>
                <p>Напишите сумму и что ищете. Покажем всё, что в неё помещается, — лучшие варианты первыми.</p>
            </div>
            <form className="pk-form compact" onSubmit={handleSubmit} noValidate>
                <div className="pk-row">
                    <span className="pk-l">Что ищете</span>
                    <div className="pk-chips" role="group" aria-label="Категория">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                className="chip"
                                aria-pressed={category === cat.id}
                                onClick={() => setCategory(cat.id)}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="pk-row pk-budget">
                    <label className="pk-l" htmlFor="pkb">Ваш бюджет</label>
                    <div className="pk-in">
                        <input
                            id="pkb"
                            inputMode="numeric"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            autoComplete="off"
                        />
                        <span>₽</span>
                    </div>
                    <div className="pk-chips">
                        {presets.map((p) => (
                            <button
                                key={p.value}
                                type="button"
                                className="mmb"
                                aria-pressed={budget === p.value}
                                onClick={() => setBudget(p.value)}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="pk-foot">
                    <button className="btn btn-accent" type="submit">
                        Подобрать
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </button>
                    <button
                        type="button"
                        className="pk-ti"
                        onClick={() => {
                            const el = document.getElementById('tradein')
                            if (el) el.scrollIntoView({ behavior: 'smooth' })
                        }}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13l-3-3M20 15H7l3 3" /></svg>
                        <span>Есть старый телефон? <b>Сдайте в трейд-ин</b></span>
                    </button>
                </div>
            </form>
        </section>
    )
}
