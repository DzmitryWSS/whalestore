"use client"
import { Card, Loading, useSetting } from "@/components/admin/kit"

export default function Content() {
  const { value: c, loading, update } = useSetting("content", {})
  if (loading || !c) return <Loading />
  const f = (k, label, ta, ph) => (
    <label className="fld" key={k}>{label}
      {ta ? <textarea className="in" value={c[k] ?? ""} placeholder={ph || ""} onChange={(e) => update(x => { x[k] = e.target.value })} />
        : <input className="in" value={c[k] ?? ""} placeholder={ph || ""} onChange={(e) => update(x => { x[k] = k === "courier" ? Number(e.target.value.replace(/\D/g, "")) || 0 : e.target.value })} />}
    </label>
  )
  return (
    <>
      <div className="grid2">
        <Card title="Первый экран">{f("slogan", "Слоган")}{f("pill", "Плашка «Новинка»")}{f("lead", "Подзаголовок", true)}</Card>
        <Card title="Контакты">{f("phone", "Телефон")}{f("addr", "Адрес магазина")}{f("hours", "Часы работы", false, "Ежедневно 11:00–21:00")}{f("courier", "Курьер по СПб, от ₽")}</Card>
      </div>
      <Card title="Мессенджеры">
        <p className="muted">Кнопки WhatsApp и MAX на сайте: в чате консультанта, меню, подвале, контактах и на странице ремонта.</p>
        <div className="grid2">{f("wa", "WhatsApp — ссылка", false, "https://wa.me/79675368903")}{f("max", "MAX — ссылка на профиль или канал", false, "https://max.ru/…")}</div>
        {!c.max && <span className="hint">Пока ссылки на MAX нет, кнопка на сайте подсказывает, что её нужно добавить.</span>}
      </Card>
      <Card title="Подписи и сноски">{f("priceNote", "Подпись под ценой", true)}{f("halvaNote", "Сноска о рассрочке Халва", true, "Условия рассрочки и банк-партнёр")}</Card>
    </>
  )
}
