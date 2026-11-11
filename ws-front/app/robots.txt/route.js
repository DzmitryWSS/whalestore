import { ROBOTS_CLOSED, ROBOTS_OPEN, isNoindexHost, requestHost } from '@/lib/noindex'

// robots.txt depends on the host (the test copy is closed, the real shop is open), so it is built per request
export const dynamic = 'force-dynamic'

export function GET(request) {
    const body = isNoindexHost(requestHost(request.headers)) ? ROBOTS_CLOSED : ROBOTS_OPEN
    return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
}
