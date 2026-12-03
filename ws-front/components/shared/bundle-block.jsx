"use client"
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useProductStore } from '@/components/store/use-product'
import { accessoriesFor, bundleTop, ATYPE, subOf } from '@/lib/accessories-data'
import { reachMetrikaGoal } from '@/components/helpers/metrika'
import useApiAccessories from '@/lib/use-api-accessories'
import useStaticAcc from '@/lib/use-static-acc'
import { AccThumb } from './acc-art'
import { linePrice, rub, plural } from '@/lib/cart-utils'
import { addAccessory } from '@/lib/cart-actions'

// "Комплект — С этим телефоном берут" on the phone page (v2.html bundleBlock)
export default function BundleBlock({ product, phonePrice, phoneInCart, addPhone }) {
  const router = useRouter()
  const api = useApiAccessories()
  const statics = useStaticAcc()
  const lines = useProductStore(s => s.selectedProducts)
  const list = useMemo(() => bundleTop(accessoriesFor(product, api, statics)).slice(0, 6), [product, api, statics])
  const inCart = (a) => lines.some(l => l.product?.id === a.id)
  const [checked, setChecked] = useState({})

  // the first three (base glass, cheapest HOCO, charger block) are pre-selected
  useEffect(() => {
    const init = {}
    list.slice(0, 3).forEach(a => { init[a.id] = true })
    setChecked(init)
  }, [list])

  if (!list.length) return null

  const sel = list.filter(a => checked[a.id] && !inCart(a))
  const accSum = sel.reduce((t, a) => t + linePrice({ product: a, selectedVariant: a.variants?.[0], selectedSimtype: a.variants?.[0]?.simTypes?.[0] }), 0)
  const total = (phoneInCart ? 0 : phonePrice) + accSum
  const label = phoneInCart ? 'Добавить аксессуары' : (sel.length ? 'Купить комплектом' : 'Добавить телефон в корзину')

  const submit = () => {
    if (!phoneInCart && !addPhone()) return
    sel.forEach(a => addAccessory(a))
    if (sel.length) reachMetrikaGoal('bundle_buy', { count: sel.length, total })
    const n = sel.length + (phoneInCart ? 0 : 1)
    toast.success(sel.length ? `Комплект добавлен: ${n} ${plural(n, ['товар', 'товара', 'товаров'])}` : 'Товар добавлен в корзину', { action: { label: 'Корзина', onClick: () => router.push('/cart') } })
  }

  return (
    <section className="bundle" id="p-bundle">
      <div className="ps-h">
        <div>
          <span className="eyebrow">Комплект</span>
          <h2>С этим телефоном берут</h2>
        </div>
        <Link href="/accessories" className="link-u">Все аксессуары для {product.title}</Link>
      </div>
      <div className="bnd-l">
        {list.map(a => {
          const inC = inCart(a)
          const price = linePrice({ product: a, selectedVariant: a.variants?.[0], selectedSimtype: a.variants?.[0]?.simTypes?.[0] })
          return (
            <label key={a.id} className={`bnd-i${inC ? ' in' : ''}`} htmlFor={`bnd-${a.id}`}>
              <input type="checkbox" id={`bnd-${a.id}`} checked={!inC && !!checked[a.id]} disabled={inC} onChange={(e) => setChecked(c => ({ ...c, [a.id]: e.target.checked }))} />
              <span className="bnd-im"><AccThumb a={a} /></span>
              <span className="bnd-t"><b>{a.title}</b><small>{inC ? 'Уже в корзине' : (ATYPE[subOf(a)] || 'Аксессуар')}</small></span>
              <span className="bnd-p">{rub(price)}</span>
            </label>
          )
        })}
      </div>
      <div className="bnd-f">
        <span className="bnd-sum">
          {sel.length
            ? <>{!phoneInCart && <span>{product.title} + </span>}{sel.length} {plural(sel.length, ['аксессуар', 'аксессуара', 'аксессуаров'])} · <b>{rub(total)}</b></>
            : 'Отметьте аксессуары для комплекта'}
        </span>
        <button type="button" className="btn btn-accent" disabled={!sel.length && phoneInCart} onClick={submit}>{label}</button>
      </div>
    </section>
  )
}
