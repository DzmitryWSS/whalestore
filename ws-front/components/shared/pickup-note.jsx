"use client"
// Блок «Как забрать в магазине» на странице товара (под кнопками покупки).
// Текст правится в админке (настройка «pickup», раздел «Тексты и контакты»); пока её нет — значения ниже.
import useSiteSetting from '@/lib/use-site-setting'
import './pickup-note.css'

export const PICKUP_DEFAULT = {
  on: true,
  title: 'Как забрать в магазине',
  text: 'Оформите заказ на сайте или позвоните перед выездом — проверим наличие и отложим товар до вашего приезда.',
  phone: '+7 (967) 536-89-03',
  address: 'Бухарестская 94к1',
  hours: '11:00–21:00',
}

const usePickup = () => ({ ...PICKUP_DEFAULT, ...(useSiteSetting('pickup', PICKUP_DEFAULT) || {}) })

const Pin = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></svg>
)

// на странице товара, под кнопками покупки
export function PickupBox() {
  const p = usePickup()
  if (!p.on) return null
  const tel = String(p.phone || '').replace(/[^\d+]/g, '')
  return (
    <div className="pk-box">
      <span className="pk-ic" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M3 9h18M9 20v-6h6v6" /></svg>
      </span>
      <div className="pk-t">
        <b>{p.title}</b>
        <p>{p.text}</p>
        <p className="pk-c">
          {p.phone && <a href={`tel:${tel}`}>{p.phone}</a>}
          {p.address && <span><Pin /> {p.address}{p.hours ? `, ${p.hours}` : ''}</span>}
        </p>
      </div>
    </div>
  )
}
