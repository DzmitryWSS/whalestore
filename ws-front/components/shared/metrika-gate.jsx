"use client"
import { useSyncExternalStore } from 'react'
import YandexMetrika from '@/components/shared/YandexMetrika'
import { COOKIE_KEY, CONSENT_EVENT, readFlag } from '@/lib/cookie-consent'
import { isMetrikaHost } from '@/lib/seo-codes'

const subscribe = (cb) => { window.addEventListener(CONSENT_EVENT, cb); window.addEventListener('storage', cb); return () => { window.removeEventListener(CONSENT_EVENT, cb); window.removeEventListener('storage', cb) } }

// statistics only after the visitor accepted cookies, and, in a production build, only on the real site (the test copy must not reach the real counter); `next dev` on localhost works too
export default function MetrikaGate() {
  const on = useSyncExternalStore(subscribe, () => readFlag(COOKIE_KEY) === 'all' && (process.env.NODE_ENV !== 'production' || isMetrikaHost(window.location.hostname)), () => false)
  return on ? <YandexMetrika /> : null
}
