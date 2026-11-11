// run: node --test lib/server-media.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { MediaError, allowedMedia, fetchMedia, isPublicAddress, validateMediaUrl } from './server-media.js'
import { clientIp, hit, resetRateLimits } from './server-rate-limit.js'

const PROD = allowedMedia({ NODE_ENV: 'production', NEXT_PUBLIC_URL: 'https://api.whalestore.ru/' })
const ok = (u, allowed = PROD) => validateMediaUrl(u, allowed).href
const bad = (u, allowed = PROD) => assert.throws(() => validateMediaUrl(u, allowed), (e) => e instanceof MediaError && e.code === 'bad_url', String(u))

test('accepts only our own media files, normalised', () => {
  assert.equal(ok('https://api.whalestore.ru/image/3bbfcc30-cd19-4ebf-939e-514b7177197e.svg'), 'https://api.whalestore.ru/image/3bbfcc30-cd19-4ebf-939e-514b7177197e.svg')
  assert.equal(ok('HTTPS://api.whalestorE.RU/image/a.png?x=1#y'), 'https://api.whalestore.ru/image/a.png') // query and fragment dropped
  assert.equal(ok('https://api.whalestore.ru:443/image/a.png'), 'https://api.whalestore.ru/image/a.png')
  // NEXT_PUBLIC_URL configured with a trailing «/» gives a doubled slash when the path is appended
  assert.equal(ok('https://api.whalestore.ru//image/a.png'), 'https://api.whalestore.ru/image/a.png')
  assert.equal(ok('https://api.whalestore.ru///image//a.png'), 'https://api.whalestore.ru/image/a.png')
})

test('rejects every way of pointing the server somewhere else', () => {
  for (const u of [
    'http://127.0.0.1/image/a.png', 'http://localhost:3001/image/a.png', 'http://169.254.169.254/latest/meta-data/', 'http://[::1]/image/a.png', 'http://0.0.0.0/image/a.png',
    'http://api.whalestore.ru/image/a.png',                       // plain http on the real host
    'https://api.whalestore.ru.evil.com/image/a.png',              // prefix of the allowed host (the old startsWith check passed this)
    'https://evilapi.whalestore.ru/image/a.png', 'https://evil.com/image/a.png',
    'https://api.whalestore.ru@evil.com/image/a.png',              // credentials trick
    'https://user:pass@api.whalestore.ru/image/a.png',
    'https://api.whalestore.ru:8443/image/a.png', 'https://api.whalestore.ru:444/image/a.png',
    'file:///etc/passwd', 'gopher://api.whalestore.ru/image/a.png', 'ftp://api.whalestore.ru/image/a.png', 'javascript:alert(1)', 'data:image/png;base64,AAAA',
    'https://api.whalestore.ru/', 'https://api.whalestore.ru/api/category/set-slug', 'https://api.whalestore.ru/image/', 'https://api.whalestore.ru/image/a/b.png',
    'https://api.whalestore.ru/image/../api/users', 'https://api.whalestore.ru/image/%2e%2e/x', 'https://api.whalestore.ru/image/a%2fb.png',
    '', null, undefined, 42, {}, 'not a url', '//evil.com/image/a.png', 'https://api.whalestore.ru/image/' + 'a'.repeat(300),
  ]) bad(u)
})

test('local API is allowed outside production only', () => {
  assert.equal(ok('http://localhost:3001/image/a.png', allowedMedia({ NODE_ENV: 'development' })), 'http://localhost:3001/image/a.png')
  bad('http://localhost:3001/image/a.png', PROD)
  bad('http://127.0.0.1:3001/image/a.png', PROD)
})

test('NEXT_PUBLIC_URL host is allowed too (and nothing else)', () => {
  const a = allowedMedia({ NODE_ENV: 'production', NEXT_PUBLIC_URL: 'https://media.example.org/' })
  assert.equal(ok('https://media.example.org/image/a.png', a), 'https://media.example.org/image/a.png')
  bad('https://other.example.org/image/a.png', a)
})

test('non-public addresses are recognised, public ones pass', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.0.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', '::', 'fe80::1', 'fc00::1', 'fd12::1', '::ffff:127.0.0.1', '::ffff:10.0.0.1', '64:ff9b::7f00:1', 'not-an-ip'])
    assert.equal(isPublicAddress(ip), false, ip)
  for (const ip of ['8.8.8.8', '1.1.1.1', '93.184.216.34', '172.32.0.1', '2606:4700:4700::1111']) assert.equal(isPublicAddress(ip), true, ip)
})

// ---- real sockets against a throw-away local server
const serve = async (handler) => {
  const s = http.createServer(handler)
  await new Promise((r) => s.listen(0, '127.0.0.1', r))
  return { port: s.address().port, close: () => new Promise((r) => { s.close(r); s.closeAllConnections() }) }
}
const target = (port, host = '127.0.0.1', local = false) => ({ href: `http://${host}:${port}/image/a.png`, entry: { protocol: 'http:', hostname: host, port: String(port), local } })
const code = (p) => p.then(() => 'ok', (e) => (e instanceof MediaError ? e.code : `other:${e.message}`))
const PNG = Buffer.from('89504e470d0a1a0a', 'hex')

test('fetchMedia: a raster image from an allowed local host is returned; the same host as non-local is refused (no connection made)', async () => {
  let hits = 0
  const s = await serve((req, res) => { hits++; res.writeHead(200, { 'content-type': 'image/png' }); res.end(PNG) })
  assert.deepEqual(await fetchMedia(target(s.port, '127.0.0.1', true)), PNG)
  hits = 0
  assert.equal(await code(fetchMedia(target(s.port, '127.0.0.1', false))), 'blocked_address')
  // a hostname that resolves to loopback (what DNS rebinding produces) is refused for the same reason
  assert.equal(await code(fetchMedia(target(s.port, 'localhost', false))), 'blocked_address')
  assert.equal(hits, 0, 'the request must never reach the server')
  await s.close()
})

test('fetchMedia: redirects are not followed, wrong types / statuses / sizes are refused', async () => {
  let inner = 0
  const s = await serve((req, res) => {
    if (req.url.startsWith('/image/redirect')) { res.writeHead(302, { location: 'http://127.0.0.1:1/secret' }); return res.end() }
    inner++
    if (req.url.startsWith('/image/svg')) { res.writeHead(200, { 'content-type': 'image/svg+xml' }); return res.end('<svg onload=alert(1)/>') }
    if (req.url.startsWith('/image/html')) { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<html>') }
    if (req.url.startsWith('/image/missing')) { res.writeHead(404); return res.end() }
    if (req.url.startsWith('/image/big')) { res.writeHead(200, { 'content-type': 'image/png', 'content-length': String(80 * 1024 * 1024) }); return res.end('x') }
    if (req.url.startsWith('/image/stream')) { res.writeHead(200, { 'content-type': 'image/png' }); const chunk = Buffer.alloc(1024 * 1024); let n = 0; const t = setInterval(() => { res.write(chunk); if (++n > 45) { clearInterval(t); res.end() } }, 1); return }
    res.writeHead(200, { 'content-type': 'image/png' }); res.end(PNG)
  })
  const t = (name) => ({ href: `http://127.0.0.1:${s.port}/image/${name}`, entry: { protocol: 'http:', hostname: '127.0.0.1', port: String(s.port), local: true } })
  assert.equal(await code(fetchMedia(t('redirect'))), 'redirect')
  assert.equal(await code(fetchMedia(t('svg'))), 'type')
  assert.equal(await code(fetchMedia(t('html'))), 'type')
  assert.equal(await code(fetchMedia(t('missing'))), 'status')
  assert.equal(await code(fetchMedia(t('big'))), 'too_large')
  assert.equal(await code(fetchMedia(t('stream'))), 'too_large') // no content-length: cut off while streaming
  assert.deepEqual(await fetchMedia(t('fine')), PNG)
  await s.close()
})

test('client address: a spoofed X-Forwarded-For entry is not trusted behind one proxy', () => {
  const h = (xff, real) => new Headers({ ...(xff ? { 'x-forwarded-for': xff } : {}), ...(real ? { 'x-real-ip': real } : {}) })
  assert.equal(clientIp(h('203.0.113.9'), 1), '203.0.113.9')                    // proxy overwrote the header
  assert.equal(clientIp(h('1.2.3.4, 203.0.113.9'), 1), '203.0.113.9')           // client sent a fake one first, proxy appended the real one
  assert.equal(clientIp(h('6.6.6.6, 5.5.5.5, 203.0.113.9'), 1), '203.0.113.9')
  assert.equal(clientIp(h('1.2.3.4, 10.0.0.2, 203.0.113.9'), 2), '10.0.0.2')    // two proxies
  assert.equal(clientIp(h(null, '198.51.100.7'), 1), '198.51.100.7')
  assert.equal(clientIp(h(null, null), 1), 'unknown')
})

test('rate limit: blocks after the limit, frees up after the window, counts keys separately', () => {
  resetRateLimits()
  const t0 = 1_000_000
  for (let i = 0; i < 3; i++) assert.equal(hit('k', 3, 60_000, t0 + i).ok, true)
  const blocked = hit('k', 3, 60_000, t0 + 10)
  assert.equal(blocked.ok, false); assert.ok(blocked.retryAfter >= 59)
  assert.equal(hit('other', 3, 60_000, t0 + 10).ok, true)
  assert.equal(hit('k', 3, 60_000, t0 + 60_001).ok, true)
})
