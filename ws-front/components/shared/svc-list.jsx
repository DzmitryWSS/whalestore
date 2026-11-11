"use client"
import React from 'react'
import { svcPrice } from '@/lib/services-data'
import { rub } from '@/lib/cart-utils'

// Setup-services checklist (v2.html svcList), used on /cart and /checkout
const SvcList = ({ list, deviceTotal, selected, onToggle, compact }) => (
    <div className={`svc-l${compact ? ' compact' : ''}`}>
        {list.map(x => {
            const on = !!selected[x.k]
            const p = svcPrice(x, deviceTotal)
            return (
                <label key={x.k} className={`svc${on ? ' on' : ''}`} htmlFor={`svc-${x.k}`}>
                    <input type="checkbox" id={`svc-${x.k}`} checked={on} onChange={() => onToggle(x.k)} />
                    <span className="svc-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: x.ic }} /></span>
                    <span className="svc-t"><b>{x.n}</b>{!compact && <small>{x.d}</small>}</span>
                    <span className="svc-p">{p ? `+${rub(p)}` : (x.pct ? `${x.pct}% от цены` : 'Бесплатно')}</span>
                </label>
            )
        })}
    </div>
)

export default SvcList
