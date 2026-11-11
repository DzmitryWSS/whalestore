"use client"
import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { legalDocs, LEGAL_ED } from '@/lib/legal-docs'

// v2.html consentBox(): checkbox + links that open the legal document in a modal
// on top of the form, so the entered data is not lost.
const ConsentBox = ({ id, checked, onChange }) => {
    const [kind, setKind] = useState(null)
    const doc = kind ? legalDocs()[kind] : null

    useEffect(() => {
        if (!kind) return
        const onKey = (e) => { if (e.key === 'Escape') setKind(null) }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [kind])

    const link = (k, text) => (
        <button type="button" className="link-u" onClick={() => setKind(k)}>{text}</button>
    )

    return (
        <>
            <label className="consent" htmlFor={id}>
                <input type="checkbox" id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} required aria-required="true" />
                <span>
                    Даю {link('consent', 'согласие на обработку персональных данных')} и принимаю {link('privacy', 'политику')}
                </span>
            </label>

            {doc && typeof document !== 'undefined' && createPortal(
                <div className="sheet lg-sheet" onClick={(e) => { if (e.target === e.currentTarget) setKind(null) }}>
                    <div className="sh-in lg-in" role="dialog" aria-label={doc.t}>
                        <button type="button" className="lb-x" onClick={() => setKind(null)} aria-label="Закрыть">×</button>
                        <h3>{doc.t}</h3>
                        <span className="muted" style={{ fontSize: 13 }}>Редакция от {LEGAL_ED}</span>
                        <div className="legal">
                            {doc.sec.map((s, i) => (
                                <section key={i}>
                                    <h2>{s[0]}</h2>
                                    {s[1].map((p, j) => <p key={j}>{p}</p>)}
                                </section>
                            ))}
                        </div>
                        <button type="button" className="btn btn-ink" onClick={() => setKind(null)}>Понятно</button>
                    </div>
                </div>,
                document.body
            )}
        </>
    )
}

export default ConsentBox
