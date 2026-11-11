// The test copy of the site (v2.whalestore.ru) must stay out of search results, the real shop must not.
// Decided per request from the host the visitor used, so the same build is correct on both and nothing has to be remembered
// when the site moves to whalestore.ru (it simply stops matching).
//   NOINDEX_HOSTS   comma-separated hosts to close, default «v2.whalestore.ru»
//   SITE_NOINDEX=1  close every host (a staging box on some other name)
export const DEFAULT_NOINDEX_HOSTS = ['v2.whalestore.ru']

/** the host the visitor asked for: the proxy's X-Forwarded-Host first, then Host; lower case, no port */
export const requestHost = (headers) => {
  const raw = headers.get('x-forwarded-host') || headers.get('host') || ''
  return raw.split(',')[0].trim().toLowerCase().replace(/:\d+$/, '')
}

export const isNoindexHost = (host, env = process.env) => {
  if (String(env.SITE_NOINDEX || '') === '1') return true
  const list = String(env.NOINDEX_HOSTS ?? '').trim() ? String(env.NOINDEX_HOSTS).split(',') : DEFAULT_NOINDEX_HOSTS
  return list.map((h) => h.trim().toLowerCase()).filter(Boolean).includes(String(host || '').toLowerCase())
}

export const ROBOTS_OPEN = 'User-agent: *\nDisallow: /*?\n\nSitemap: https://whalestore.ru/sitemap.xml\n'
export const ROBOTS_CLOSED = 'User-agent: *\nDisallow: /\n'
export const NOINDEX_HEADER = 'noindex, nofollow'
