"use client"
import React, { useEffect, useState } from 'react'
import { axiosClient } from '@/http/axios'
import { usePromoStore } from '@/components/store/use-promo'

// «Промокод»: the field of the cart and of the checkout. `sum` is the goods sum the discount is counted from;
// the server (POST /promo/check) decides whether the code is valid and how much it takes off.
// `local` = { applied, setApplied }: the quick «Долями» order keeps its code to itself, the cart's code is not touched.
export default function PromoBox({ sum, local }) {
    const cartApplied = usePromoStore(s => s.applied)
    const setCartApplied = usePromoStore(s => s.setApplied)
    const clearCart = usePromoStore(s => s.clear)
    const applied = local ? local.applied : cartApplied
    const setApplied = local ? local.setApplied : setCartApplied
    const clear = local ? () => local.setApplied(null) : clearCart
    const [code, setCode] = useState('')
    const [msg, setMsg] = useState('')
    const [busy, setBusy] = useState(false)

    // the discount depends on the sum (a % code, a minimum order): check the applied code again when the sum changes
    useEffect(() => {
        if (!applied || !sum) return
        let alive = true
        axiosClient.post('/promo/check', { code: applied.code, sum }).then(({ data }) => {
            if (!alive) return
            if (data.ok) { if (data.discount !== applied.discount) setApplied({ code: data.code, discount: data.discount }) }
            else { clear(); setMsg(data.message || 'Промокод больше не действует') }
        }).catch(() => { })
        return () => { alive = false }
    }, [sum]) // eslint-disable-line

    const apply = async () => {
        const c = code.trim()
        if (!c || busy) return
        setMsg(''); setBusy(true)
        try {
            const { data } = await axiosClient.post('/promo/check', { code: c, sum })
            if (data.ok) { setApplied({ code: data.code, discount: data.discount }); setCode('') }
            else setMsg(data.message || 'Промокод не найден')
        } catch {
            setMsg('Не удалось проверить промокод. Попробуйте ещё раз')
        } finally { setBusy(false) }
    }

    return (
        <div className="promo-box">
            {applied ? (
                <span className="fine">Промокод {applied.code} применён · <button type="button" className="link-u" onClick={() => { clear(); setMsg('') }}>Убрать</button></span>
            ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                    <label className="field" style={{ flex: 1, minWidth: 0 }} htmlFor="promo">
                        <span className="sr">Промокод</span>
                        <input id="promo" value={code} placeholder="Промокод" autoComplete="off" onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply() } }} />
                    </label>
                    <button type="button" className="btn btn-line" onClick={apply} disabled={!code.trim() || busy}>Применить</button>
                </div>
            )}
            {msg && <span className="fine" role="status" style={{ color: '#B3261E' }}>{msg}</span>}
        </div>
    )
}
