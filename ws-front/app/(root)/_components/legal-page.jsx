import Link from 'next/link'
import { legalDocs, LEGAL_ED } from '@/lib/legal-docs'

const KINDS = ['privacy', 'consent']

// Document page from v2.html legalPage(): dark head, side navigation between the documents + the text
const LegalPage = ({ kind }) => {
    const D = legalDocs()
    const d = D[kind] || D.privacy

    return (
        <>
            <section className="page-head">
                <div className="wrap">
                    <div className="crumbs">
                        <Link href="/">Главная</Link>
                        <span>/</span>
                        <span>Документы</span>
                    </div>
                    <h1>{d.t}</h1>
                    <p style={{ margin: 0, color: 'var(--ink-soft)', maxWidth: 680 }}>{d.lead} Редакция от {LEGAL_ED}</p>
                </div>
            </section>

            <div className="wrap page-body">
                <div className="lg-layout">
                    <nav className="lg-side" aria-label="Документы">
                        {KINDS.map(k => (
                            <Link
                                key={k}
                                href={`/${k}`}
                                className={`lg-nav${k === kind ? ' on' : ''}`}
                                aria-current={k === kind ? 'page' : undefined}
                                style={{ textDecoration: 'none', display: 'block' }}
                            >
                                {D[k].t}
                            </Link>
                        ))}
                    </nav>
                    <article className="legal">
                        {d.sec.map((s, i) => (
                            <section key={i}>
                                <h2 style={{ fontWeight: 700 }}>{s[0]}</h2>
                                {s[1].map((p, j) => <p key={j}>{p}</p>)}
                            </section>
                        ))}
                    </article>
                </div>
            </div>
        </>
    )
}

export default LegalPage
