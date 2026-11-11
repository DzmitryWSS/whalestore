"use client"
import { useState } from "react"
import Link from "next/link"
import { Card, Loading, Tabs, useFetch, useSetting } from "@/components/admin/kit"

const PAGES = [["home", "Главная"], ["catalog", "Каталог"], ["repair", "Ремонт"], ["tradein", "Трейд-ин"], ["picker", "Подбор по бюджету"], ["delivery", "Доставка и оплата"], ["warranty", "Гарантия"], ["returns", "Возврат"], ["contacts", "Контакты"], ["faq", "Вопросы и ответы"], ["promo", "Акции"], ["bonus", "Бонусы"]]
const Cnt = ({ len, max }) => <span className={`cnt-l${len > max ? " bad" : ""}`}>{len} / {max}</span>

export default function Seo() {
  const [tab, setTab] = useState("p")
  const { value: seo, loading, update } = useSetting("seo", { pages: {}, cats: {} })
  const { data: cats } = useFetch("/category")
  if (loading || !seo) return <Loading />
  const rows = tab === "p" ? PAGES.map(([k, n]) => ["pages", k, n]) : (cats || []).map(c => ["cats", c.slug || String(c.id), c.name])

  return (
    <>
      <Tabs value={tab} onChange={setTab} label="Раздел" items={[["p", "Страницы"], ["c", "Категории"], ["g", "Товары"]]} />
      {tab === "g" ? (
        <Card title="SEO товаров">
          <p className="muted">У каждого товара в разделе «Товары» → карточка можно задать свой title и description. Пустые поля заполняются по шаблону автоматически: «{"{Модель}"} купить в СПб от {"{цена}"} — оригинал | Whale Store».</p>
          <Link href="/admin-product" className="btn" style={{ alignSelf: "flex-start" }}>Открыть товары</Link>
        </Card>
      ) : (
        <Card title={tab === "p" ? "Страницы сайта" : "Категории каталога"}>
          <p className="muted">Оставьте поле пустым — сайт подставит шаблон. Title — до 65–75 символов, description — 140–160.{tab === "c" ? " Текст категории показывается под товарами и помогает в поиске." : ""}</p>
          {rows.map(([grp, k, n]) => { const v = (seo[grp] || {})[k] || {}; return (
            <div className="seo-e" key={grp + k}>
              <b>{n}</b>
              <label className="fld">Title <Cnt len={(v.t || "").length} max={75} /><input className="in" placeholder="Автоматически по шаблону" value={v.t || ""} onChange={(e) => update(s => { (s[grp] = s[grp] || {}); (s[grp][k] = s[grp][k] || {}).t = e.target.value })} /></label>
              <label className="fld">Description <Cnt len={(v.d || "").length} max={160} /><textarea className="in" rows={2} placeholder="Автоматически по шаблону" value={v.d || ""} onChange={(e) => update(s => { (s[grp] = s[grp] || {}); (s[grp][k] = s[grp][k] || {}).d = e.target.value })} /></label>
              {tab === "c" && <label className="fld">Текст категории<textarea className="in" rows={3} placeholder="2–3 абзаца о категории: что есть в наличии, чем вы отличаетесь" value={v.text || ""} onChange={(e) => update(s => { (s[grp] = s[grp] || {}); (s[grp][k] = s[grp][k] || {}).text = e.target.value })} /></label>}
            </div>) })}
        </Card>
      )}
    </>
  )
}
