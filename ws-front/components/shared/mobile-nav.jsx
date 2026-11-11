"use client"
import React from 'react'
import Link from 'next/link'
import { useSidebar } from '../store/use-sidebar'
import { useProductStore } from '../store/use-product'
import { useHelp } from '../store/use-help'
import { useSpecialOrder } from '../store/use-special-order'
import { MAX_URL } from '@/lib/site-links'
import useSections from '@/lib/use-sections'
import { sectionName, sectionHidden } from '@/lib/sections'

const TG_SVG = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.4 4.3 2.9 11.4c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.8-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.3-1.6z"/>
    </svg>
)

const WA_SVG = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 20l1.3-4.1A8 8 0 1 1 8.2 18.8z"/>
        <path d="M9.2 8.8c-.3.9.2 2.5 1.6 3.9s3 1.9 3.9 1.6l.7-1.2-1.6-.9-.8.6a3.5 3.5 0 0 1-1.6-1.6l.6-.8-.9-1.6z" fill="currentColor" stroke="none"/>
    </svg>
)

const MAX_SVG = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="6"/>
        <path d="M8 15.5V9l4 4 4-4v6.5"/>
    </svg>
)

const MobileNav = () => {
    const { setOpen, open } = useSidebar()
    const sections = useSections() // names / hidden sections set in the admin
    const shown = (slug) => !sectionHidden(sections, slug)
    const nm = (slug, fb) => sectionName(sections, slug, fb)
    const { totalCount: storedCount } = useProductStore()
    const [mountedNav, setMountedNav] = React.useState(false)
    React.useEffect(() => setMountedNav(true), [])
    const totalCount = mountedNav ? storedCount : 0
    const { setOpen: setHelpOpen } = useHelp()

    // Handle Escape key and body scroll lock
    React.useEffect(() => {
        if (!open) return

        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpen(false)
            }
        }
        window.addEventListener('keydown', handleKeyDown)

        return () => {
            document.body.style.overflow = originalOverflow
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [open, setOpen])

    const handleSearchClick = () => {
        setOpen(false)
        const qInput = document.getElementById('q')
        const searchbar = document.getElementById('searchbar')
        if (searchbar) {
            searchbar.hidden = false
        }
        if (qInput) {
            qInput.focus()
        } else {
            window.location.href = '/catalog'
        }
    }

    const handleSpecialOrderClick = () => {
        setOpen(false)
        useSpecialOrder.getState().show('')
    }

    return (
        <>
            <nav className="tabbar" aria-label="Быстрые разделы">
                <Link href="/"><button type="button"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/></svg>Главная</button></Link>
                <Link href="/catalog"><button type="button"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>Каталог</button></Link>
                <Link href="/trade-in"><button type="button"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>Трейд-ин</button></Link>
                <Link href="/favorites"><button type="button"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>Избранное</button></Link>
                <Link href="/cart"><button type="button"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 7h14l-1.5 12h-11z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>Корзина<span className="badge-n" hidden={totalCount === 0}>{totalCount}</span></button></Link>
            </nav>

            <div
                className={`drawer ${open ? 'open' : ''}`}
                id="drawer"
                hidden={!open}
                onClick={(e) => {
                    if (e.target.id === 'drawer') setOpen(false)
                }}
            >
                <div className="panel" role="dialog" aria-label="Меню">
                    <button
                        type="button"
                        className="icon-btn close"
                        aria-label="Закрыть меню"
                        onClick={() => setOpen(false)}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
                    </button>
                    <Link href="/catalog" onClick={() => setOpen(false)} className="item">Каталог</Link>
                    <Link href="/catalog?cat=iphone" onClick={() => setOpen(false)} className="item">iPhone</Link>
                    {shown('smartfony') && <Link href="/catalog?cat=smartfony" onClick={() => setOpen(false)} className="item">{nm('smartfony', 'Смартфоны')}</Link>}
                    {shown('naushniki') && <Link href="/catalog?cat=naushniki" onClick={() => setOpen(false)} className="item">{nm('naushniki', 'Наушники')}</Link>}
                    <Link href="/trade-in" onClick={() => setOpen(false)} className="item" style={{ color: 'var(--sky, #8FB0FF)' }}>Трейд-ин</Link>
                    <Link href="/repair" onClick={() => setOpen(false)} className="item">Ремонт</Link>
                    <Link href="/delivery" onClick={() => setOpen(false)} className="item">Доставка и оплата</Link>
                    <Link href="/warranty" onClick={() => setOpen(false)} className="item">Гарантия</Link>
                    <Link href="/#picker" onClick={() => setOpen(false)} className="item">Подбор по бюджету</Link>
                    {shown('bu') && <Link href="/catalog?cat=bu" onClick={() => setOpen(false)} className="item">{nm('bu', 'Б/У техника')}</Link>}
                    <button type="button" className="item" onClick={handleSpecialOrderClick}>Привезём под заказ</button>
                    {shown('aksessuary') && <Link href="/accessories" onClick={() => setOpen(false)} className="item">{nm('aksessuary', 'Аксессуары')}</Link>}
                    <Link href="/#specials" onClick={() => setOpen(false)} className="item">Акции</Link>
                    <Link href="/compare" onClick={() => setOpen(false)} className="item">Сравнение</Link>
                    <Link href="/favorites" onClick={() => setOpen(false)} className="item">Избранное</Link>
                    <Link href="/warranty#returns" onClick={() => setOpen(false)} className="item">Возврат</Link>
                    <Link href="/faq" onClick={() => setOpen(false)} className="item">Вопросы и ответы</Link>
                    <Link href="/contacts" onClick={() => setOpen(false)} className="item">Контакты</Link>
                    <button type="button" className="item" onClick={handleSearchClick}>Поиск</button>

                    <div className="drawer-msg">
                        <div className="msg-l">
                            <a className="msg tg" href="https://t.me/whalestoreru" target="_blank" rel="noopener">
                                {TG_SVG}Telegram
                            </a>
                            <a className="msg wa" href="https://wa.me/79675368903" target="_blank" rel="noopener">
                                {WA_SVG}WhatsApp
                            </a>
                            <a className="msg mx" href={MAX_URL} target="_blank" rel="noopener">
                                {MAX_SVG}MAX
                            </a>
                        </div>
                    </div>
                    <a href="tel:+79675368903" className="drawer-phone">
                        +7 (967) 536-89-03
                    </a>
                </div>
            </div>
        </>
    )
}

export default MobileNav
