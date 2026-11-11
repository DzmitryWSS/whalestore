// Server-side only (route handlers). In-memory sliding window: one Node process = one counter set, which is how `next start` runs here.
// The client address is read the way the proxy in front of the app writes it: with TRUST_PROXY_HOPS proxies (default 1: nginx) the
// address the proxy saw is the LAST X-Forwarded-For entry; entries to its left are whatever the client sent and are not trusted.

const buckets = new Map()

const hopsFromEnv = () => {
  const n = Number(process.env.TRUST_PROXY_HOPS ?? 1)
  return Number.isInteger(n) && n >= 0 ? n : 1
}

/** address of the client behind `hops` trusted proxies; 'unknown' when it cannot be read */
export const clientIp = (headers, hops = hopsFromEnv()) => {
  const xff = String(headers.get('x-forwarded-for') || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (hops > 0 && xff.length >= hops) return xff[xff.length - hops]
  return headers.get('x-real-ip') || 'unknown'
}

/**
 * @returns {{ ok: boolean, retryAfter: number }} — counts this call; ok=false when more than `limit` calls fall in the last `windowMs`
 */
export const hit = (key, limit, windowMs, now = Date.now()) => {
  const list = (buckets.get(key) || []).filter((t) => now - t < windowMs)
  if (list.length >= limit) {
    buckets.set(key, list)
    return { ok: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - list[0])) / 1000)) }
  }
  list.push(now)
  buckets.set(key, list)
  if (buckets.size > 20000) for (const [k, v] of buckets) if (!v.length || now - v[v.length - 1] > 3600_000) buckets.delete(k)
  return { ok: true, retryAfter: 0 }
}

export const resetRateLimits = () => buckets.clear() // tests
