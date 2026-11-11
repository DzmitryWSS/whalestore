"use client"
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const HEADER_OFFSET = 90

const scrollToId = (id) => {
    const el = document.getElementById(id)
    if (!el) return false
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    return true
}

// Anchor links like /#halva, /#faq, /#reviews.
// 1) From another page: home blocks are lazy-loaded (next/dynamic), so wait for the target to exist.
// 2) On the same page: scroll smoothly with an offset so the block is not hidden under the sticky header.
const HashScroll = () => {
    const pathname = usePathname()

    useEffect(() => {
        const id = decodeURIComponent(window.location.hash.slice(1))
        if (!id) return

        let tries = 0
        const timer = setInterval(() => {
            tries++
            if (scrollToId(id) || tries > 60) clearInterval(timer)
        }, 100)

        return () => clearInterval(timer)
    }, [pathname])

    useEffect(() => {
        const onClick = (e) => {
            const a = e.target.closest?.('a[href*="#"]')
            if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
            const url = new URL(a.href, window.location.href)
            if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return
            const id = decodeURIComponent(url.hash.slice(1))
            if (!document.getElementById(id)) return
            e.preventDefault()
            e.stopPropagation() // keep Next's own (offset-less) scroll out of the way
            window.history.pushState(null, '', url.pathname + url.search + url.hash)
            scrollToId(id)
        }
        document.addEventListener('click', onClick, true)
        return () => document.removeEventListener('click', onClick, true)
    }, [])

    return null
}

export default HashScroll
