"use client"
import { useEffect, useState } from "react"
import { DOLYAMI, HALVA_MONTHS, markupPrice, mergePay } from "@/lib/pricing"
import { Card, Field, Hint, Loading, Row, Select, Toggle, api, errText, rub, save, useFetch, useSetting } from "@/components/admin/kit"

const payPrice = markupPrice

export default function Price() {
  const { value: price, loading, update } = useSetting("price", { round: 10, pay: mergePay(null) })
  const { value: so, update: updSo } = useSetting("so", { days: "3–4 дня", prepay: 2000, on: true })
  const { data: cats } = useFetch("/category")
  const { data: brands } = useFetch("/brand")
  const [g, setG] = useState({ category: "", brandId: "", value: "", unit: "pct" })
  const [prev, setPrev] = useState("")
  const ex = 100000

  const gBody = (preview) => ({ category: g.category || undefined, brandId: g.brandId ? Number(g.brandId) : undefined, value: Number(String(g.value).replace("−", "-").replace(",", ".")), unit: g.unit, preview })
  const valid = g.value !== "" && !Number.isNaN(Number(String(g.value).replace("−", "-").replace(",", "."))) && Number(String(g.value).replace("−", "-").replace(",", ".")) !== 0
  useEffect(() => {
    if (!valid) { setPrev(""); return }
    const t = setTimeout(() => api.post("/pricing/bulk", gBody(true)).then(x => setPrev(`Изменится вариантов: ${x.data.count}${x.data.sample[0] ? `. Например: ${rub(x.data.sample[0].from)} → ${rub(x.data.sample[0].to)}` : ""}`)).catch(() => setPrev("")), 400)
    return () => clearTimeout(t)
  }, [g.category, g.brandId, g.value, g.unit]) // eslint-disable-line

  if (loading || !price || !so) return <Loading />
  const r = Number(price.round) || 10
  const pay = mergePay(price.pay) // nothing saved yet (or a method missing) = the site's defaults, so the table is never empty
  const setPay = (i, patch) => update(p => { p.pay = mergePay(p.pay); Object.assign(p.pay[i], patch) })
  const dolyami = pay.find(o => o.k === DOLYAMI)
  // «Долями по категориям»: { categoryId: % }; empty field = the general Долями markup
  const setCatMarkup = (id, v) => update(p => {
    p.pay = mergePay(p.pay)
    p.dolyamiCategoryMarkup = { ...(p.dolyamiCategoryMarkup || {}) }
    if (v === null) delete p.dolyamiCategoryMarkup[id]
    else p.dolyamiCategoryMarkup[id] = v
  })

  const apply = () => {
    if (!valid || !window.confirm(`${prev}\n\nПрименить?`)) return
    save(() => api.post("/pricing/bulk", gBody(false)), "Цены обновлены").then(x => { setPrev(`Готово: обновлено вариантов — ${x.data.count}`); setG({ ...g, value: "" }) }).catch(() => { })
  }

  return (
    <>
      <Card title="Наценка за способ оплаты">
        <p className="muted">На сайте цена указывается за наличные. Для остальных способов сайт добавляет наценку и округляет вверх.</p>
        <div className="tbl-w"><table>
          <thead><tr><th>Способ</th><th>Описание для покупателя</th><th className="num">Наценка, %</th><th className="num">Пример: товар за {rub(ex)}</th><th>Показывать</th></tr></thead>
          <tbody>{pay.map((o, i) => (
            <tr key={o.k}>
              <td><b>{o.n}</b></td>
              <td><input className="in" style={{ width: "100%", minWidth: 220 }} value={o.d} onChange={(e) => setPay(i, { d: e.target.value })} /></td>
              <td className="num"><input className="in pin" style={{ width: 80 }} inputMode="decimal" disabled={o.k === "cash"} value={o.m} onChange={(e) => setPay(i, { m: Number(String(e.target.value).replace(",", ".")) || 0 })} /></td>
              <td className="num"><b>{rub(payPrice(ex, o.m, r))}</b>{o.k === "halva" && <><br /><span className="hint">{rub(Math.ceil(payPrice(ex, o.m, r) / HALVA_MONTHS))} × 36</span></>}</td>
              <td><Toggle checked={o.on} onChange={(v) => setPay(i, { on: v })} label="Показывать" /></td>
            </tr>
          ))}</tbody>
        </table></div>
        <Row><Field label="Округлять цены до" style={{ maxWidth: 220 }}><Select value={String(price.round)} onChange={(v) => update(p => { p.pay = mergePay(p.pay); p.round = Number(v) }, true)} options={[["1", "1 ₽"], ["10", "10 ₽"], ["100", "100 ₽"]]} /></Field></Row>
      </Card>

      <Card title="Долями по категориям">
        <p className="muted">Пустое поле — общая наценка Долями ({dolyami.m}%). 0 — цена как за наличные. Покупатель видит только итоговую цену, проценты на сайт не уходят.</p>
        <div className="tbl-w"><table>
          <thead><tr><th>Категория</th><th className="num">Наценка, %</th><th className="num">Пример: товар за {rub(ex)}</th></tr></thead>
          <tbody>{(cats || []).map(c => {
            const own = price.dolyamiCategoryMarkup?.[c.id]
            return (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td className="num"><input className="in pin" style={{ width: 92 }} type="number" min="0" max="100" step="any"
                  aria-label={`Наценка Долями: ${c.name}`} placeholder={String(dolyami.m)} defaultValue={own ?? ""}
                  onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur() }}
                  onBlur={(e) => {
                    const el = e.currentTarget
                    if (!el.validity.valid) { el.reportValidity(); return }
                    const next = el.value === "" ? null : el.valueAsNumber
                    if (next !== (own ?? null)) setCatMarkup(c.id, next)
                  }} /></td>
                <td className="num">{rub(payPrice(ex, own ?? dolyami.m, r))}</td>
              </tr>
            )
          })}</tbody>
        </table></div>
      </Card>

      <Card title="Изменить цены группой">
        <p className="muted">Например, поднять все Samsung на 2% или снизить аксессуары на 500 ₽.</p>
        <Row>
          <Select value={g.category} onChange={(v) => setG({ ...g, category: v })} options={[["", "Все товары"], ...((cats || []).map(c => [c.slug, c.name]))]} aria-label="Что меняем" />
          <Select value={g.brandId} onChange={(v) => setG({ ...g, brandId: v })} options={[["", "Любой бренд"], ...((brands || []).map(b => [String(b.id), b.name]))]} aria-label="Бренд" />
          <input className="in" style={{ width: 100 }} placeholder="+2 или −500" value={g.value} onChange={(e) => setG({ ...g, value: e.target.value })} aria-label="Изменение" />
          <Select value={g.unit} onChange={(v) => setG({ ...g, unit: v })} options={[["pct", "%"], ["rub", "₽"]]} aria-label="Единица" />
          <button className="btn pri" disabled={!valid} onClick={apply}>Применить</button>
        </Row>
        <Hint>{prev}</Hint>
      </Card>

      <Card title="Под заказ" right={<Toggle checked={so.on} onChange={(v) => updSo(s => { s.on = v })} label="Предлагать под заказ" />}>
        <p className="muted">Если у варианта выключено «В наличии», на сайте вместо «Купить» появится «Заказать с предоплатой». Заявка придёт в Telegram.</p>
        <div className="grid2">
          <Field label="Срок доставки"><input className="in" value={so.days} onChange={(e) => updSo(s => { s.days = e.target.value })} /></Field>
          <Field label="Предоплата, ₽"><input className="in" inputMode="numeric" value={Number(so.prepay).toLocaleString("ru-RU")} onChange={(e) => updSo(s => { s.prepay = Number(e.target.value.replace(/\D/g, "")) || 0 })} /></Field>
        </div>
        <div className="so-prev"><b>Так увидит покупатель:</b> Под заказ — привезём за {so.days} после предоплаты {rub(so.prepay)}</div>
      </Card>
    </>
  )
}
