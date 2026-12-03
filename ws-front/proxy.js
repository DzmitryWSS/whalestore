import { NextResponse } from 'next/server'
import { NOINDEX_HEADER, isNoindexHost, requestHost } from '@/lib/noindex'
import { redirectFor, isSectionPath } from '@/lib/slug-redirects'
import { adminRedirectFor } from '@/lib/admin-redirects'

// Search engines are told not to index (and not to follow) anything served from a closed host — on every response, pages included.
// A section / tab whose address was changed in the admin answers 301 to the new address.
// So does any address listed in the admin «SEO» → «Редиректы» (checked first: it is the site owner's explicit choice).
export async function proxy(request) {
    const { pathname, search } = request.nextUrl
    const manual = await adminRedirectFor(pathname)
    if (manual) return NextResponse.redirect(new URL(`${encodeURI(manual)}${search}`, request.url), 301)
    if (/^\/catalog\/smartfony\/iphone\/?$/.test(pathname)) return NextResponse.redirect(new URL(`/catalog/iphone${search}`, request.url), 301)
    if (isSectionPath(pathname)) {
        const to = await redirectFor(pathname)
        if (to) return NextResponse.redirect(new URL(`${to}${search}`, request.url), 301)
    }
    const res = NextResponse.next()
    if (isNoindexHost(requestHost(request.headers))) res.headers.set('X-Robots-Tag', NOINDEX_HEADER)
    return res
}

export const config = { matcher: ['/((?!_next/static|_next/image).*)'] }
