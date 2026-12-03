"use client"
import React from 'react'
import { useRouter } from 'next/navigation'
import { useUpsellStore } from '@/components/store/use-upsell'
import { useProductStore } from '@/components/store/use-product'
import { useServicesStore } from '@/components/store/use-services'
import { accessoriesFor, bundleTop } from '@/lib/accessories-data'
import useApiAccessories from '@/lib/use-api-accessories'
import useStaticAcc from '@/lib/use-static-acc'
import { AccThumb } from './acc-art'
import { svcPrice } from '@/lib/services-data'
import { useSvcList } from '@/lib/use-site-lists'
import { linePrice, rub, lineLabel } from '@/lib/cart-utils'
import { addAccessory, removeAccessory } from '@/lib/cart-actions'

const CHECK = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
const PLUS = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>

export default function UpsellSheet() {
  const SVC = useSvcList()
  const router = useRouter()
  const { open, line, close } = useUpsellStore()
  const lines = useProductStore(s => s.selectedProducts)
  const xwarOn = useServicesStore(s => !!s.selected.xwar)
  const toggleSvc = useServicesStore(s => s.toggle)
  const api = useApiAccessories(open)
  const statics = useStaticAcc(open)

  if (!open || !line) return null
  const { product, variant, color, sim } = line
  const list = bundleTop(accessoriesFor(product, api, statics)).slice(0, 4)
  const xw = SVC.find(x => x.k === 'xwar')
  const phonePrice = linePrice({ product, selectedVariant: variant, selectedSimtype: sim })
  const label = lineLabel({ product, selectedVariant: variant, selectedColor: color, selectedSimtype: sim })
  const inCart = (a) => lines.some(l => l.product?.id === a.id)

  return (
    <div className="sheet" onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      <div className="sh-in" role="dialog" aria-label="С этим телефоном берут">
        <button className="lb-x" type="button" onClick={close} aria-label="Закрыть">×</button>
        <div className="sh-ok">
          <span className="ok">{CHECK}</span>
          <span><b>{product.title} в корзине</b><small>{label}</small></span>
        </div>
        <h3>С этим телефоном берут</h3>
        <div className="sh-l">
          {list.map(a => {
            const on = inCart(a)
            return (
              <div className="sh-i" key={a.id}>
                <span className="bnd-im"><AccThumb a={a} /></span>
                <span className="bnd-t"><b>{a.title}</b><small>{rub(linePrice({ product: a, selectedVariant: a.variants?.[0], selectedSimtype: a.variants?.[0]?.simTypes?.[0] }))}</small></span>
                <button type="button" className={`add${on ? ' in' : ''}`} onClick={() => (on ? removeAccessory(a) : addAccessory(a, { goal: 'upsell_add' }))} aria-label={on ? 'Убрать из корзины' : 'Добавить'}>{on ? CHECK : PLUS}</button>
              </div>
            )
          })}
        </div>
        {xw && (
          <label className={`sh-war${xwarOn ? ' on' : ''}`} htmlFor="sh-xwar">
            <input type="checkbox" id="sh-xwar" checked={xwarOn} onChange={() => toggleSvc('xwar')} />
            <span className="svc-ic" dangerouslySetInnerHTML={{ __html: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${xw.ic}</svg>` }} />
            <span><b>+1 год гарантии</b><small>{xw.pct}% от цены · {rub(svcPrice(xw, phonePrice))}</small></span>
          </label>
        )}
        <div className="sh-f">
          <button type="button" className="btn btn-line" onClick={close}>Продолжить покупки</button>
          <button type="button" className="btn btn-accent" onClick={() => { close(); router.push('/cart') }}>Перейти в корзину</button>
        </div>
      </div>
    </div>
  )
}
