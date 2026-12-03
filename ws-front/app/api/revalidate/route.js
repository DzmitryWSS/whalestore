import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import crypto from 'crypto'

// Cache reset for the site. Called by ws-b (admin «Кэш сайта», auto-clear after a save, nightly clear) with the shared secret.
// The shop reads its data through the API at render time, so what gets stale is the pre-rendered pages — those are revalidated by path.
const PAGES = {
    catalog: [['/', 'page'], ['/catalog', 'page'], ['/catalog/[slug]', 'page'], ['/product/[slug]', 'page'], ['/accessories', 'page']],
    prices: [['/', 'page'], ['/catalog', 'page'], ['/catalog/[slug]', 'page'], ['/product/[slug]', 'page'], ['/accessories', 'page'], ['/trade-in', 'page'], ['/rassrochka-i-kredit', 'page']],
    content: [['/', 'page'], ['/delivery', 'page'], ['/repair', 'page'], ['/contacts', 'page'], ['/faq', 'page'], ['/warranty', 'page'], ['/returns', 'page'], ['/offer', 'page'], ['/privacy', 'page'], ['/consent', 'page'], ['/promo', 'page'], ['/blog', 'page'], ['/blog/[slug]', 'page'], ['/reviews', 'page'], ['/trade-in', 'page'],
        // titles / descriptions / category texts from the admin «SEO»
        ['/catalog', 'page'], ['/catalog/[slug]', 'page'], ['/picker', 'page'], ['/rassrochka-i-kredit', 'page'], ['/product/[slug]', 'page']],
    banners: [['/', 'page'], ['/promo', 'page']],
}

const same = (a, b) => {
    const x = Buffer.from(String(a)), y = Buffer.from(String(b))
    return x.length === y.length && crypto.timingSafeEqual(x, y)
}

export async function POST(req) {
    const secret = process.env.REVALIDATE_SECRET
    if (!secret) return NextResponse.json({ ok: false, error: 'REVALIDATE_SECRET is not set' }, { status: 503 })
    if (!same(req.headers.get('x-revalidate-secret') || '', secret)) return NextResponse.json({ ok: false }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const scopes = (Array.isArray(body?.scopes) ? body.scopes : []).filter(s => PAGES[s])
    if (!scopes.length || scopes.length === Object.keys(PAGES).length) {
        revalidatePath('/', 'layout') // everything
        return NextResponse.json({ ok: true, scopes: Object.keys(PAGES), all: true })
    }
    const done = new Set()
    for (const s of scopes) for (const [p, t] of PAGES[s]) {
        const k = `${p}|${t}`
        if (done.has(k)) continue
        done.add(k)
        revalidatePath(p, t)
    }
    return NextResponse.json({ ok: true, scopes })
}
