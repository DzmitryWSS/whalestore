"use client"
import React from 'react'
import Link from 'next/link'
import { formatRub } from '@/lib/pricing'

// prices: cheapest in-stock price of each model from the catalog (the same rule as the product cards); no price -> no «от» line
export default function CompareBlock({ prices = {} }) {
    return (
        <section className="section">
            <div className="sec-head">
                <div>
                    <span className="eyebrow">Сравнение</span>
                    <h2>Не можете выбрать?</h2>
                </div>
                <Link href="/compare" className="link-u">Открыть сравнение</Link>
            </div>
            <div className="cmp-teaser">
                <table className="cmp mini">
                    <thead>
                        <tr>
                            <th></th>
                            <th scope="col">
                                <Link href="/catalog" className="cmp-im">
                                    <span className="pimg" style={{ height: '88px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <svg className="pa" width="43.4" height="89" viewBox="0 0 160 328" aria-hidden="true">
                                            <defs>
                                                <linearGradient id="g3c" x1="0" y1="0" x2="1" y2="1">
                                                    <stop offset="0" stopColor="#E8762F" />
                                                    <stop offset="1" stopColor="#a75522" />
                                                </linearGradient>
                                            </defs>
                                            <rect x="2" y="2" width="156" height="324" rx="34" fill="url(#g3c)" stroke="#55688C" strokeWidth="2" />
                                            <rect x="14" y="14" width="78" height="78" rx="22" fill="#be6127" stroke="rgba(255,255,255,.18)" />
                                            <circle cx="36" cy="36" r="14" fill="#0B1220" stroke="#6B7FA3" strokeWidth="2" />
                                            <circle cx="70" cy="36" r="14" fill="#0B1220" stroke="#6B7FA3" strokeWidth="2" />
                                            <circle cx="36" cy="70" r="14" fill="#0B1220" stroke="#6B7FA3" strokeWidth="2" />
                                            <circle cx="70" cy="70" r="5" fill="#E9D9A8" fillOpacity=".85" />
                                        </svg>
                                    </span>
                                </Link>
                                <b>iPhone 17 Pro Max</b>
                                {prices.pro > 0 && <span className="muted">от {formatRub(prices.pro)}</span>}
                            </th>
                            <th scope="col">
                                <Link href="/catalog" className="cmp-im">
                                    <span className="pimg" style={{ height: '88px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <svg className="pa" width="43.4" height="89" viewBox="0 0 160 328" aria-hidden="true">
                                            <defs>
                                                <linearGradient id="g4c" x1="0" y1="0" x2="1" y2="1">
                                                    <stop offset="0" stopColor="#BFD8EE" />
                                                    <stop offset="1" stopColor="#8a9cab" />
                                                </linearGradient>
                                            </defs>
                                            <rect x="2" y="2" width="156" height="324" rx="34" fill="url(#g4c)" stroke="#B9C1CD" strokeWidth="2" />
                                            <rect x="14" y="14" width="78" height="78" rx="22" fill="#9db1c3" stroke="#C9D0DB" />
                                            <circle cx="36" cy="36" r="14" fill="#0B1220" stroke="#9AA3B0" strokeWidth="2" />
                                            <circle cx="70" cy="36" r="14" fill="#0B1220" stroke="#9AA3B0" strokeWidth="2" />
                                            <circle cx="36" cy="70" r="14" fill="#0B1220" stroke="#9AA3B0" strokeWidth="2" />
                                            <circle cx="70" cy="70" r="5" fill="#E9D9A8" fillOpacity=".85" />
                                        </svg>
                                    </span>
                                </Link>
                                <b>iPhone Air</b>
                                {prices.air > 0 && <span className="muted">от {formatRub(prices.air)}</span>}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="diff">
                            <th scope="row">Экран</th>
                            <td>6,9″ OLED ProMotion, 120 Гц</td>
                            <td>6,5″ OLED ProMotion, 120 Гц</td>
                        </tr>
                        <tr>
                            <th scope="row">Процессор</th>
                            <td>Apple A19 Pro</td>
                            <td>Apple A19 Pro</td>
                        </tr>
                        <tr className="diff">
                            <th scope="row">Камеры</th>
                            <td>48 + 48 + 48 Мп, зум 4×</td>
                            <td>48 Мп</td>
                        </tr>
                        <tr className="diff">
                            <th scope="row">Вес</th>
                            <td>231 г</td>
                            <td>165 г</td>
                        </tr>
                    </tbody>
                </table>
                <div className="ct-side">
                    <p>Выберите 2–4 устройства — покажем характеристики рядом и выделим различия.</p>
                    <Link href="/compare" className="btn btn-accent">
                        Сравнить подробно
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </Link>
                </div>
            </div>
        </section>
    )
}
