// Search-engine / analytics codes: Google and Yandex site verification and the Yandex Metrika counter.
//
// They are on in every build now (before, the build had to be made with SHOW_SEO_CODES=1, and a production build made without it simply had no
// counter at all — Metrika then reported that it could not see the code on the site). Set SHOW_SEO_CODES=0 to switch the verification tags off.
//
// The test copy (v2.whalestore.ru) must still not connect to the real accounts, so the counter itself starts only on the real hosts below
// (checked in the browser: components/shared/metrika-gate.jsx). Another host for a check: NEXT_PUBLIC_METRIKA_HOSTS=host1,host2 at build time.
export const SHOW_SEO_CODES = process.env.SHOW_SEO_CODES !== '0'

export const METRIKA_HOSTS = String(process.env.NEXT_PUBLIC_METRIKA_HOSTS || 'whalestore.ru,www.whalestore.ru').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean)
export const isMetrikaHost = (host) => METRIKA_HOSTS.includes(String(host || '').toLowerCase())
