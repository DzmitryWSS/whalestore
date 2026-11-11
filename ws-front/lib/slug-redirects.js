// 301 for addresses changed in the admin («Разделы и подгруппы» → SlugRedirect in ws-b): old section / tab addresses keep working
// and pass their weight to the new ones. The table is small; it is fetched at most once a minute per server process.
const TTL = 60_000
let cache = { at: 0, map: new Map() }
let inflight = null

const SERVER = () => process.env.NEXT_PUBLIC_SERVER_URL

async function load() {
  if (!SERVER()) return cache.map
  if (Date.now() - cache.at < TTL) return cache.map
  inflight = inflight || fetch(`${SERVER()}/sections/redirects`, { signal: AbortSignal.timeout(1500), cache: 'no-store' })
    .then(r => (r.ok ? r.json() : []))
    .then(rows => { cache = { at: Date.now(), map: new Map((Array.isArray(rows) ? rows : []).map(x => [x.from, x.to])) } })
    .catch(() => { cache = { at: Date.now() - TTL + 10_000, map: cache.map } }) // API down: keep the old table, retry in 10 s
    .finally(() => { inflight = null })
  await inflight
  return cache.map
}

// only section pages can be redirected
export const isSectionPath = (pathname) => pathname.startsWith('/catalog/') || pathname.startsWith('/accessories/')

/** the new address for a path, or null */
export async function redirectFor(pathname) {
  if (!isSectionPath(pathname)) return null
  const clean = pathname.replace(/\/+$/, '')
  const map = await load()
  const hit = map.get(clean)
  return hit && hit !== clean ? hit : null
}
