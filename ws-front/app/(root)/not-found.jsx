import Link from 'next/link'

// a missing page is not the home page: no canonical / og:url of the home page, closed for search engines
export const metadata = {
    title: 'Страница не найдена | Whale store',
    description: 'Такой страницы нет. Вернитесь на главную или откройте каталог.',
    robots: { index: false, follow: false },
    alternates: { canonical: null },
    openGraph: { title: 'Страница не найдена | Whale store', description: 'Такой страницы нет. Вернитесь на главную или откройте каталог.', url: null },
}

export default function NotFound() {
    return (
        <section className="section" style={{ minHeight: '50vh', display: 'grid', alignContent: 'center', gap: 16 }}>
            <div className="wrap">
                <span className="eyebrow">Ошибка 404</span>
                <h1>Страница не найдена</h1>
                <p style={{ color: 'var(--ink-muted)' }}>Возможно, адрес изменился или товар уже снят с продажи.</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
                    <Link href="/" className="btn btn-ink">На главную</Link>
                    <Link href="/catalog" className="btn btn-line">В каталог</Link>
                </div>
            </div>
        </section>
    )
}
