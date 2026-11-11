"use client"
import React, { useEffect, useState } from 'react'

// Modals and sheets (react-hook-form, zod, radix dialogs, legal texts…) are not needed for the first paint.
// Their code is loaded after the first user interaction (or 3 s of idle time) instead of with the page —
// this keeps the initial JavaScript small. Store-driven modals open as soon as they are mounted.
const LOADERS = [
  () => import('@/components/modals/help-modal').then(m => m.default),
  () => import('@/components/modals/catalog-modal').then(m => m.default),
  () => import('@/components/shared/service-modal').then(m => m.RepairModal),
  () => import('@/components/shared/TradeInForm').then(m => m.TradeInModal),
  () => import('@/components/shared/upsell-sheet').then(m => m.default),
  () => import('@/components/shared/special-order-sheet').then(m => m.default),
  () => import('@/components/shared/consultant-fab').then(m => m.default),
]
const EVENTS = ['scroll', 'click', 'touchstart', 'keydown', 'mousemove']

export default function DeferredUi() {
  const [comps, setComps] = useState([])

  useEffect(() => {
    let done = false
    const load = () => {
      if (done) return
      done = true
      EVENTS.forEach(ev => window.removeEventListener(ev, load))
      Promise.all(LOADERS.map(l => l())).then(list => setComps(list))
    }
    EVENTS.forEach(ev => window.addEventListener(ev, load, { once: true, passive: true }))
    const t = setTimeout(load, 3000)
    return () => { clearTimeout(t); EVENTS.forEach(ev => window.removeEventListener(ev, load)) }
  }, [])

  return comps.map((C, i) => <C key={i} />)
}
