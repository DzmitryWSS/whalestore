"use client"
// Google Analytics 4 from the admin («SEO» → «Счётчики»): the same rules as Яндекс Метрика (components/shared/metrika-gate.jsx) —
// only after the visitor accepted cookies, and in a production build only on the real site, so the test copy never reaches the account.
import { useSyncExternalStore } from 'react'
import Script from 'next/script'
import { COOKIE_KEY, CONSENT_EVENT, readFlag } from '@/lib/cookie-consent'
import { isMetrikaHost } from '@/lib/seo-codes'

const subscribe = (cb) => { window.addEventListener(CONSENT_EVENT, cb); window.addEventListener('storage', cb); return () => { window.removeEventListener(CONSENT_EVENT, cb); window.removeEventListener('storage', cb) } }

/** @param {{ id: string }} props a GA4 measurement id already checked by validCodes() (G-XXXXXXXX) */
export default function Ga4Gate({ id }) {
  const on = useSyncExternalStore(subscribe, () => readFlag(COOKIE_KEY) === 'all' && (process.env.NODE_ENV !== 'production' || isMetrikaHost(window.location.hostname)), () => false)
  if (!on || !/^G-[A-Z0-9]{4,15}$/.test(id || '')) return null
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`}</Script>
    </>
  )
}
