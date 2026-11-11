// Fetching product photos for /api/image-optimize and /api/cutout without turning them into a proxy for the whole internet.
//  1. validateMediaUrl: only OUR media files — https, the API host from NEXT_PUBLIC_URL (+ api.whalestore.ru), no credentials, the path
//     /image/<file name> that ws-b's FileService produces. Anything else is rejected before a request is made.
//  2. fetchMedia: connects only to public addresses (checked on the address that is really used, so DNS rebinding cannot swap it
//     afterwards), follows no redirects, caps the size and the time, and accepts raster image types only.
import dns from 'node:dns'
import http from 'node:http'
import https from 'node:https'
import net from 'node:net'

export class MediaError extends Error {
  constructor(code, message) { super(message || code); this.code = code }
}

const MEDIA_PATH = /^\/image\/[A-Za-z0-9._-]{1,200}$/
const RASTER = /^image\/(jpeg|png|webp|avif|gif)\b/i
// the largest product photo in the catalog is 24.5 MB / 24.5 Mpx PNG (originals from the photographer): room for ~1.6x that
export const MAX_BYTES = 40 * 1024 * 1024
export const MAX_PIXELS = 60_000_000
const TIMEOUT_MS = 15000

const entryOf = (raw, local = false) => {
  try {
    const u = new URL(raw)
    return { protocol: u.protocol, hostname: u.hostname.toLowerCase(), port: u.port || (u.protocol === 'https:' ? '443' : '80'), local }
  } catch { return null }
}

/** hosts media may come from: the API host (NEXT_PUBLIC_URL), api.whalestore.ru, and — outside production only — the local API */
export const allowedMedia = (env = process.env) => {
  const list = [entryOf(env.NEXT_PUBLIC_URL || ''), entryOf('https://api.whalestore.ru')]
  if (env.NODE_ENV !== 'production') list.push(entryOf('http://localhost:3001', true), entryOf('http://127.0.0.1:3001', true))
  return list.filter(Boolean)
}

/** @returns {{ href: string, entry: object }} the normalised URL (no query, no fragment) or throws MediaError('bad_url') */
export const validateMediaUrl = (raw, allowed = allowedMedia()) => {
  if (typeof raw !== 'string' || !raw || raw.length > 2048) throw new MediaError('bad_url')
  let u
  try { u = new URL(raw) } catch { throw new MediaError('bad_url') }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new MediaError('bad_url')
  if (u.username || u.password) throw new MediaError('bad_url')
  const port = u.port || (u.protocol === 'https:' ? '443' : '80')
  const entry = allowed.find((a) => a.protocol === u.protocol && a.hostname === u.hostname.toLowerCase() && a.port === port)
  if (!entry) throw new MediaError('bad_url')
  // the site builds media URLs as `${NEXT_PUBLIC_URL}/${path}`: when NEXT_PUBLIC_URL ends with a slash that gives «https://host//image/x.png»,
  // which the API serves — so repeated slashes are folded instead of refused
  const pathname = u.pathname.replace(/\/{2,}/g, '/')
  if (!MEDIA_PATH.test(pathname)) throw new MediaError('bad_url')
  return { href: `${u.protocol}//${u.host}${pathname}`, entry }
}

// ---- addresses that must never be connected to
const blocked = new net.BlockList()
for (const [net4, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]]) blocked.addSubnet(net4, bits, 'ipv4')
for (const [net6, bits] of [['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8], ['2001:db8::', 32], ['64:ff9b::', 96], ['100::', 64]]) blocked.addSubnet(net6, bits, 'ipv6')

/** true when `ip` is a public unicast address (IPv4-mapped IPv6 is judged by the IPv4 inside) */
export const isPublicAddress = (ip) => {
  const family = net.isIP(ip)
  if (!family) return false
  return !blocked.check(ip, family === 4 ? 'ipv4' : 'ipv6')
}

// dns.lookup replacement used by the socket: the address that passes the check is the address that is connected to
const guardedLookup = (allowPrivate) => (hostname, options, cb) => {
  dns.lookup(hostname, { ...options, all: true, verbatim: true }, (err, addrs) => {
    if (err) return cb(err)
    const ok = allowPrivate ? addrs : addrs.filter((a) => isPublicAddress(a.address))
    if (!ok.length) return cb(new MediaError('blocked_address', 'host resolves to a non-public address'))
    if (options && options.all) return cb(null, ok)
    cb(null, ok[0].address, ok[0].family)
  })
}

/** @returns {Promise<Buffer>} body of a validated media URL; rejects with MediaError (blocked_address | redirect | status | type | too_large | timeout | network) */
export const fetchMedia = ({ href, entry }) => new Promise((resolve, reject) => {
  const allowPrivate = entry.local || process.env.ALLOW_PRIVATE_MEDIA_HOST === '1'
  // a host written as an IP address never goes through the lookup below: check it here
  const host = new URL(href).hostname.replace(/^\[|\]$/g, '')
  if (!allowPrivate && net.isIP(host) && !isPublicAddress(host)) return reject(new MediaError('blocked_address', 'non-public address'))
  const lib = href.startsWith('https:') ? https : http
  const req = lib.request(href, { method: 'GET', timeout: TIMEOUT_MS, headers: { 'User-Agent': 'WhaleStore-Media/1.0', Accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif' }, lookup: guardedLookup(allowPrivate) }, (res) => {
    const fail = (code) => { res.destroy(); reject(new MediaError(code)) }
    if (res.statusCode >= 300 && res.statusCode < 400) return fail('redirect')
    if (res.statusCode !== 200) return fail('status')
    if (!RASTER.test(String(res.headers['content-type'] || ''))) return fail('type')
    if (Number(res.headers['content-length']) > MAX_BYTES) return fail('too_large')
    const chunks = []
    let size = 0
    res.on('data', (c) => { size += c.length; if (size > MAX_BYTES) return fail('too_large'); chunks.push(c) })
    res.on('end', () => resolve(Buffer.concat(chunks)))
    res.on('error', () => reject(new MediaError('network')))
  })
  req.on('timeout', () => { req.destroy(); reject(new MediaError('timeout')) })
  req.on('error', (e) => reject(e instanceof MediaError ? e : e.code === 'blocked_address' ? e : new MediaError('network', e.message)))
  req.end()
})
