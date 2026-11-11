"use client"
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { COOKIE_KEY, NOTICE_KEY, readFlag, writeFlag, setCookieConsent } from '@/lib/cookie-consent'

// Two notices, one after another: the cookie consent first, then the note about prices (shown once, remembered).
export const PRICE_NOTICE = 'Все цены на сайте указаны со скидкой за наличный расчёт. При оплате картой или в Сплит скидка не применяется, итоговая сумма показывается при оформлении заказа. Обращаем Ваше внимание на то, что данный сайт носит исключительно информационный характер и ни при каких условиях не является публичной офертой, определяемой положениями статьи 437 Гражданского кодекса Российской Федерации. Для получения более подробной информации об указанных акциях, а также о стоимости товаров обращайтесь к менеджерам по продажам.'

export default function SiteNotices() {
  const [step, setStep] = useState(null) // null = not decided yet (server / first paint), 'cookie' | 'price' | 'none'

  useEffect(() => {
    const next = !readFlag(COOKIE_KEY) ? 'cookie' : !readFlag(NOTICE_KEY) ? 'price' : 'none'
    const t = setTimeout(() => setStep(next), 1200) // not on top of the first paint
    return () => clearTimeout(t)
  }, [])

  const choose = (v) => { setCookieConsent(v); setStep(readFlag(NOTICE_KEY) ? 'none' : 'price') }
  const closePrice = () => { writeFlag(NOTICE_KEY, '1'); setStep('none') }

  if (step === 'cookie') return (
    <div className="notice" role="dialog" aria-label="Файлы cookie" aria-live="polite">
      <b className="notice-t">Мы используем файлы cookie</b>
      <p>Они нужны для работы корзины и сайта, а ещё помогают нам считать посещения (Яндекс Метрика). Нажимая «Принять», вы соглашаетесь на их использование. Подробнее — в <Link href="/privacy" className="link-u">Политике обработки персональных данных</Link>.</p>
      <div className="notice-b">
        <button type="button" className="btn btn-accent" onClick={() => choose('all')}>Принять</button>
        <button type="button" className="btn btn-ghost-l" onClick={() => choose('necessary')}>Только необходимые</button>
      </div>
    </div>
  )

  if (step === 'price') return (
    <div className="notice notice-price" role="dialog" aria-label="Важная информация о ценах" aria-live="polite">
      <b className="notice-t">Важная информация о ценах</b>
      <p>{PRICE_NOTICE}</p>
      <div className="notice-b">
        <button type="button" className="btn btn-accent" onClick={closePrice}>Понятно</button>
      </div>
    </div>
  )

  return null
}
