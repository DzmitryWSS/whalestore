"use client"
import { useState } from "react"
import Link from "next/link"
import { Card, Loading, Tabs, useFetch, useSetting } from "@/components/admin/kit"
import { cleanPath, redirectMap, validCodes } from "@/lib/seo"

const PAGES = [["home", "Главная"], ["catalog", "Каталог"], ["repair", "Ремонт"], ["tradein", "Трейд-ин"], ["picker", "Подбор по бюджету"], ["delivery", "Доставка и оплата"], ["warranty", "Гарантия"], ["returns", "Возврат"], ["contacts", "Контакты"], ["faq", "Вопросы и ответы"], ["promo", "Акции"]]
const Cnt = ({ len, max }) => <span className={`cnt-l${len > max ? " bad" : ""}`}>{len} / {max}</span>

// counter / verification codes: what to paste and where it comes from
const CODES = [
  ["yandex", "Яндекс.Вебмастер — код подтверждения", "Вебмастер → Настройки → Права доступа → метатег. Можно вставить весь тег или только код (16 символов)", "36bf403e06934b8d"],
  ["google", "Google Search Console — код подтверждения", "Search Console → Настройки → Подтверждение → HTML-тег. Можно вставить весь тег или только код", "AbCdEf…"],
  ["bing", "Bing Webmaster Tools — код подтверждения", "Bing Webmaster → Add site → HTML Meta Tag (msvalidate.01). Можно вставить весь тег или только код (32 символа)", "0123456789ABCDEF…"],
  ["ga4", "Google Analytics 4 — идентификатор потока", "Analytics → Администратор → Потоки данных → Идентификатор (G-…). Счётчик включится после согласия посетителя на cookie, как и Метрика", "G-XXXXXXXXXX"],
]

function Redirects({ seo, update }) {
  const list = Array.isArray(seo.redirects) ? seo.redirects : []
  const working = redirectMap(list)
  const setRow = (i, field, v) => update(s => { s.redirects = Array.isArray(s.redirects) ? s.redirects : []; s.redirects[i] = { ...(s.redirects[i] || {}), [field]: v } })
  const addRow = () => update(s => { s.redirects = [...(Array.isArray(s.redirects) ? s.redirects : []), { from: "", to: "" }] })
  const delRow = (i) => update(s => { s.redirects = (s.redirects || []).filter((_, j) => j !== i) })
  const status = (r) => {
    const from = cleanPath(r.from), to = cleanPath(r.to)
    if (!from && !to) return ["", "muted"]
    if (!from || !to) return ["заполните оба адреса", "bad"]
    if (working.get(from)) return [`работает → ${working.get(from)}`, "ok"]
    return ["не применяется: адрес служебный, главная, совпадает с новым, повторяется или образует цикл", "bad"]
  }
  return (
    <Card title="Редиректы (301)" right={<button type="button" className="btn sm" onClick={addRow}>+ Добавить</button>}>
      <p className="muted">Старый адрес → новый. Нужен, когда товар сняли с продажи или страница сменила адрес: посетители и поисковики попадут на новую страницу, а позиции в поиске перейдут к ней. Можно вставлять полные ссылки — сайт сам оставит путь. Начинает работать в течение минуты после сохранения.</p>
      {list.length === 0 && <p className="muted">Редиректов пока нет. Пример: /product/iphone-13-pro-bu → /catalog/bu</p>}
      {list.map((r, i) => { const [text, cls] = status(r); return (
        <div key={i} className="seo-e" style={{ gap: 6 }}>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <input className="in" style={{ flex: "1 1 220px" }} placeholder="Старый адрес, например /product/iphone-13-pro-bu" value={r.from || ""} onChange={e => setRow(i, "from", e.target.value)} aria-label="Старый адрес" />
            <span aria-hidden>→</span>
            <input className="in" style={{ flex: "1 1 220px" }} placeholder="Новый адрес, например /catalog/bu" value={r.to || ""} onChange={e => setRow(i, "to", e.target.value)} aria-label="Новый адрес" />
            <button type="button" className="btn sm danger" onClick={() => delRow(i)}>Удалить</button>
          </div>
          {text && <small className={cls === "bad" ? "bad" : "muted"}>{text}</small>}
        </div>) })}
    </Card>
  )
}

function Codes({ seo, update }) {
  const codes = seo.codes || {}
  const ok = validCodes(codes)
  const set = (k, v) => update(s => { s.codes = { ...(s.codes || {}), [k]: v } })
  return (
    <Card title="Счётчики и подтверждение сайта">
      <p className="muted">Коды добавляются в &lt;head&gt; каждой страницы. Принимаются только коды в правильном формате — лишний текст не попадёт на сайт. Яндекс Метрика уже подключена в коде (106495983).</p>
      {CODES.map(([k, name, hint, ph]) => (
        <label className="fld" key={k}>
          {name} {codes[k] ? (ok[k] ? <span className="cnt-l">✓ принят</span> : <span className="cnt-l bad">неверный формат</span>) : null}
          <input className="in" placeholder={ph} value={codes[k] || ""} onChange={e => set(k, e.target.value)} />
          <small className="muted">{hint}</small>
        </label>
      ))}
    </Card>
  )
}

function Products({ seo }) {
  const entries = Object.entries(seo.products || {}).filter(([, v]) => v && (v.t || v.d || v.noindex))
  return (
    <Card title="SEO товаров">
      <p className="muted">Свой title и description и «Скрыть из поиска» задаются в карточке товара: «Товары» → товар → блок «SEO в поиске». Пустые поля заполняются автоматически: «Купить {"{Модель}"} в СПб — оригинал, рассрочка 0-0-36 | Whale Store», описание — из краткого описания варианта или начала описания товара.</p>
      <Link href="/admin-product" className="btn" style={{ alignSelf: "flex-start" }}>Открыть товары</Link>
      {entries.length > 0 && (
        <div style={{ display: "grid", gap: 6 }}>
          <b>Товары со своими настройками ({entries.length})</b>
          {entries.map(([slug, v]) => (
            <div key={slug} className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              <code>/product/{slug}</code>
              {v.t && <span className="cnt-l">title</span>}
              {v.d && <span className="cnt-l">description</span>}
              {v.noindex && <span className="cnt-l bad">скрыт из поиска</span>}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

export default function Seo() {
  const [tab, setTab] = useState("p")
  const { value: seo, loading, update } = useSetting("seo", { pages: {}, cats: {} })
  const { data: cats } = useFetch("/category")
  if (loading || !seo) return <Loading />
  const rows = tab === "p" ? PAGES.map(([k, n]) => ["pages", k, n]) : (cats || []).map(c => ["cats", c.slug || String(c.id), c.name])

  return (
    <>
      <Tabs value={tab} onChange={setTab} label="Раздел" items={[["p", "Страницы"], ["c", "Категории"], ["g", "Товары"], ["r", "Редиректы"], ["k", "Счётчики"]]} />
      {tab === "g" ? <Products seo={seo} />
        : tab === "r" ? <Redirects seo={seo} update={update} />
        : tab === "k" ? <Codes seo={seo} update={update} />
        : (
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
