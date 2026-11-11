"use client"
import React, { useEffect, useState } from 'react'
import { useSpecialOrder } from '@/components/store/use-special-order'
import useSiteSetting, { SO_DEFAULT } from '@/lib/use-site-setting'
import { sendLead } from '@/lib/lead'
import { reachMetrikaGoal } from '@/components/helpers/metrika'
import ConsentBox from './consent-box'

const BOX = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4M12 11v10M7.5 5l9 4" /></svg>
const CHECK = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
const rub = (n) => `${Number(n).toLocaleString('ru-RU')} ₽`

function formatPhone(val) {
  let d = val.replace(/\D/g, '')
  if (!d) return ''
  if (['7', '8'].includes(d[0])) d = d.slice(1)
  d = d.slice(0, 10)
  let out = '+7'
  if (d.length) out += ' (' + d.slice(0, 3)
  if (d.length >= 3) out += ')'
  if (d.length > 3) out += ' ' + d.slice(3, 6)
  if (d.length > 6) out += '-' + d.slice(6, 8)
  if (d.length > 8) out += '-' + d.slice(8, 10)
  return out
}

export default function SpecialOrderSheet() {
  const { open, what, price, close } = useSpecialOrder()
  const so = useSiteSetting('so', SO_DEFAULT)
  const [form, setForm] = useState({ what: '', note: '', name: '', phone: '', via: 'Позвонить', pd: false })
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  // every opening starts a fresh form
  useEffect(() => {
    if (!open) return
    setForm({ what: what || '', note: '', name: '', phone: '', via: 'Позвонить', pd: false })
    setMsg(''); setDone(false)
  }, [open]) // eslint-disable-line
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, close])

  if (!open) return null

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    if (!form.what.trim()) { setMsg('Напишите, что привезти'); return }
    if (!form.name.trim()) { setMsg('Укажите имя'); return }
    if (form.phone.replace(/\D/g, '').length < 11) { setMsg('Укажите телефон полностью'); return }
    if (!form.pd) { setMsg('Нужно согласие на обработку персональных данных'); return }
    setSending(true)
    try {
      await sendLead('SPECIAL', [
        ['Что привезти', form.what.trim()],
        ['Цена на сайте', price ? rub(price) : ''],
        ['Пожелания', form.note.trim()],
        ['Имя', form.name.trim()],
        ['Телефон', form.phone],
        ['Связаться', form.via],
      ], { name: form.name.trim(), phone: form.phone, consent: form.pd, totalSum: price || undefined })
      reachMetrikaGoal('special_request_success')
      setDone(true)
    } catch (err) {
      console.error(err)
      setMsg('Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="sheet" onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      {done ? (
        <div className="sh-in so-form" role="dialog" aria-label="Заявка отправлена">
          <button type="button" className="lb-x" onClick={close} aria-label="Закрыть">×</button>
          <div className="so-ok">
            <span className="ok">{CHECK}</span>
            <h3>Заявка принята</h3>
            <p>Менеджер свяжется с вами, подтвердит цену и пришлёт реквизиты для предоплаты {rub(so.prepay)}. Привезём за {so.days} после оплаты.</p>
          </div>
          <button type="button" className="btn btn-ink" onClick={close}>Хорошо</button>
        </div>
      ) : (
        <form className="sh-in so-form" role="dialog" aria-label="Привезти под заказ" onSubmit={submit} noValidate>
          <button type="button" className="lb-x" onClick={close} aria-label="Закрыть">×</button>
          <div className="so-hd">
            <span className="so-ic">{BOX}</span>
            <span>
              <h3>Привезём под заказ</h3>
              <small>{price ? `Цена на сайте ${rub(price)} наличными.` : 'Найдём нужное устройство и назовём цену.'} Срок — {so.days} после предоплаты {rub(so.prepay)}, она входит в стоимость.</small>
            </span>
          </div>
          <label className="field" htmlFor="so-w">Что привезти
            <input id="so-w" value={form.what} onChange={(e) => setForm({ ...form, what: e.target.value })} placeholder="Например, iPhone 17 Pro 1 ТБ Deep Blue" />
          </label>
          <label className="field" htmlFor="so-n">Пожелания <small>— по желанию</small>
            <input id="so-n" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Цвет, память, бюджет, к какому сроку" />
          </label>
          <div className="mf-row">
            <label className="field" htmlFor="so-nm">Имя
              <input id="so-nm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Как к вам обращаться" autoFocus={!!form.what && !form.name} />
            </label>
            <label className="field" htmlFor="so-p">Телефон
              <input id="so-p" type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })} placeholder="+7 (___) ___-__-__" />
            </label>
          </div>
          <fieldset className="so-via">
            <legend>Как с вами связаться</legend>
            {['Позвонить', 'Telegram', 'WhatsApp', 'MAX'].map(x => (
              <label key={x}><input type="radio" name="via" value={x} checked={form.via === x} onChange={() => setForm({ ...form, via: x })} /><span>{x}</span></label>
            ))}
          </fieldset>
          <ConsentBox id="pd-special" checked={form.pd} onChange={(v) => setForm({ ...form, pd: v })} />
          <button className="btn btn-accent" type="submit" disabled={sending}>{sending ? 'Отправляем…' : 'Отправить заявку'}</button>
          <span className="fine" role="status" style={{ color: '#B3261E' }}>{msg}</span>
        </form>
      )}
    </div>
  )
}
