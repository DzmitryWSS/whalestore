// run: node --test lib/noindex.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { ROBOTS_CLOSED, ROBOTS_OPEN, isNoindexHost, requestHost } from './noindex.js'

const h = (o) => new Headers(o)

test('the test copy is closed by default, the real shop is not', () => {
  assert.equal(isNoindexHost('v2.whalestore.ru', {}), true)
  assert.equal(isNoindexHost('V2.Whalestore.ru', {}), true)
  for (const host of ['whalestore.ru', 'www.whalestore.ru', 'api.whalestore.ru', 'evil-v2.whalestore.ru', 'v2.whalestore.ru.evil.com', '', undefined]) assert.equal(isNoindexHost(host, {}), false, String(host))
})

test('NOINDEX_HOSTS replaces the list, SITE_NOINDEX=1 closes everything', () => {
  const env = { NOINDEX_HOSTS: ' staging.example.org , v2.whalestore.ru ' }
  assert.equal(isNoindexHost('staging.example.org', env), true)
  assert.equal(isNoindexHost('v2.whalestore.ru', env), true)
  assert.equal(isNoindexHost('whalestore.ru', env), false)
  assert.equal(isNoindexHost('whalestore.ru', { SITE_NOINDEX: '1' }), true)
  assert.equal(isNoindexHost('whalestore.ru', { SITE_NOINDEX: '0' }), false)
  assert.equal(isNoindexHost('v2.whalestore.ru', { NOINDEX_HOSTS: 'other.example' }), false) // an explicit list wins over the default
})

test('the host is what the visitor typed: X-Forwarded-Host first, port and case ignored', () => {
  assert.equal(requestHost(h({ host: 'localhost:3000', 'x-forwarded-host': 'v2.whalestore.ru' })), 'v2.whalestore.ru')
  assert.equal(requestHost(h({ host: 'V2.whalestore.ru:443' })), 'v2.whalestore.ru')
  assert.equal(requestHost(h({ 'x-forwarded-host': 'whalestore.ru, v2.whalestore.ru' })), 'whalestore.ru')
  assert.equal(requestHost(h({})), '')
})

test('robots.txt: closed host gets «Disallow: /», the open one keeps the old rules and the sitemap', () => {
  assert.match(ROBOTS_CLOSED, /^User-agent: \*\nDisallow: \/\n$/)
  assert.match(ROBOTS_OPEN, /Disallow: \/\*\?/)
  assert.match(ROBOTS_OPEN, /Sitemap: https:\/\/whalestore\.ru\/sitemap\.xml/)
})

test('there is no static robots.txt left to shadow the route', () => {
  assert.equal(existsSync(new URL('../public/robots.txt', import.meta.url)), false)
  assert.match(readFileSync(new URL('../app/robots.txt/route.js', import.meta.url), 'utf8'), /force-dynamic/)
})
