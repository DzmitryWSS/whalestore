"use client"
import { Suspense, useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { METRIKA_ID, reachMetrikaGoal } from '@/components/helpers/metrika'

// The site is a single-page app: the browser does not reload between pages, so every route change is sent as a hit by hand
// (without it Metrika sees only the first page of a visit). The first page is sent by `init`.
function PageHits() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const prevUrl = useRef(null)

  useEffect(() => {
    const query = searchParams.toString()
    const url = window.location.origin + pathname + (query ? `?${query}` : '')
    if (prevUrl.current === null) { prevUrl.current = url; return }
    if (prevUrl.current === url) return
    window.ym?.(METRIKA_ID, 'hit', url, { referer: prevUrl.current })
    prevUrl.current = url
  }, [pathname, searchParams])

  return null
}

const MESSENGER = /(^|\.)(wa\.me|whatsapp\.com|t\.me|telegram\.(me|org)|max\.ru|vk\.com|vk\.me)$/i

// phone / messenger clicks: one delegated listener instead of editing every link on the site
function ClickGoals() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target?.closest?.('a[href]')
      if (!a) return
      const href = a.getAttribute('href') || ''
      if (/^tel:/i.test(href)) { reachMetrikaGoal('phone_click', { href }); return }
      if (/^https?:/i.test(href)) {
        try { if (MESSENGER.test(new URL(href).hostname)) reachMetrikaGoal('messenger_click', { href }) } catch { /* bad url */ }
      }
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
  return null
}

export default function MetrikaEvents() {
  return (
    <>
      <ClickGoals />
      <Suspense fallback={null}><PageHits /></Suspense>
    </>
  )
}
