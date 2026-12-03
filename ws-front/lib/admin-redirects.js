// 301 redirects typed in the admin («SEO» → «Редиректы»): an old address (a product no longer sold, a renamed page) sends visitors
// and search engines to the new one. The list lives in the public «seo» setting and is fetched at most once a minute per server
// process; if the API is down, the last known list keeps working. redirectMap() drops loops, service routes and the home page.
import { redirectMap, cleanPath } from './seo.js'

const TTL = 60_000
let cache = { at: 0, map: new Map() }
let inflight = null

const SERVER = () => process.env.NEXT_PUBLIC_SERVER_URL

async function load() {
  if (!SERVER()) return cache.map
  if (Date.now() - cache.at < TTL) return cache.map
  inflight = inflight || fetch(`${SERVER()}/settings/public/seo`, { signal: AbortSignal.timeout(1500), cache: 'no-store' })
    .then(r => (r.ok ? r.text() : ''))
    .then(t => { let v = null; try { v = t ? JSON.parse(t) : null } catch { v = null } cache = { at: Date.now(), map: redirectMap(v?.redirects) } })
    .catch(() => { cache = { at: Date.now() - TTL + 10_000, map: cache.map } }) // API down: keep the old list, retry in 10 s
    .finally(() => { inflight = null })
  await inflight
  return cache.map
}

/** the new address for a path, or null */
export async function adminRedirectFor(pathname) {
  const map = await load()
  if (!map.size) return null
  const hit = map.get(cleanPath(pathname))
  return hit || null
}
