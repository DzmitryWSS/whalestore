"use client"
import { useState } from "react"
import { Card, Loading, Row, Tabs, useSetting } from "@/components/admin/kit"
import { rpSeed } from "@/lib/repair-data"
import { isCompleteRepair } from "@/lib/repair-source"

// until something is saved, the admin shows the price list the site uses (lib/repair-data.js); the first edit saves the whole list
const SEED = rpSeed()
const DEVN = { iphone: "iPhone", ipad: "iPad", mac: "Mac", watch: "Watch", airpods: "AirPods" }

export default function Repair() {
  const [dv, setDv] = useState("iphone")
  const [bulk, setBulk] = useState("")
  const { value: R0, loading, update: update0 } = useSetting("repair", SEED)
  if (loading || !R0) return <Loading />
  // a saved but incomplete document (an empty object, a missing device) is completed from the site's table, so the page never hangs on «Загружаем…»
  const R = isCompleteRepair(R0) ? R0 : { ...SEED, ...R0, set: { ...SEED.set, ...(R0.set || {}) }, dev: { ...SEED.dev, ...(R0.dev || {}) } }
  const update = (fn, imm) => update0(r => { if (!isCompleteRepair(r)) { r.set = { ...SEED.set, ...(r.set || {}) }; r.dev = { ...SEED.dev, ...(r.dev || {}) } } return fn(r) ?? r }, imm)
  const T = R.dev[dv]
  const st = R.set
  if (!T) return <Loading />
  const sf = (k, label, ph, num) => (
    <label className="fld" key={k}>{label}
      <input className="in" inputMode={num ? "numeric" : undefined} placeholder={ph || ""} value={String(st[k] ?? "")} onChange={(e) => update(r => { r.set[k] = num ? Number(e.target.value.replace(/\D/g, "")) || 0 : e.target.value })} />
    </label>
  )
  const applyBulk = () => {
    const pct = Number(String(bulk).replace("−", "-").replace(",", "."))
    if (!pct) return
    update(r => { const d = r.dev[dv]; Object.keys(d.prices).forEach(m => Object.keys(d.prices[m]).forEach(k => { if (d.prices[m][k] > 0) d.prices[m][k] = Math.round((d.prices[m][k] * (1 + pct / 100)) / 100) * 100 })) }, true)
    setBulk("")
  }

  // a new work gets its own key and a 0 price («по итогам диагностики») for every model; deleting a work removes its prices too
  const addWork = () => update(r => {
    const d = r.dev[dv]
    const k = `w${Date.now().toString(36)}`
    d.works.push({ k, n: `Новая поломка ${d.works.length + 1}`, sym: "", time: "после диагностики", q: 0 })
    d.models.forEach(m => { d.prices[m] = { ...(d.prices[m] || {}), [k]: 0 } })
  }, true)
  const removeWork = (i) => update(r => {
    const d = r.dev[dv]
    if (d.works.length <= 1) return
    const [gone] = d.works.splice(i, 1)
    Object.keys(d.prices).forEach(m => { if (d.prices[m]) delete d.prices[m][gone.k] })
  }, true)

  return (
    <>
      <Card title="Условия ремонта">
        <p className="muted">Показываются на странице «Ремонт» у каждой поломки и в заявке.</p>
        <div className="grid2">{sf("diag", "Диагностика", "Бесплатно, 15–20 минут")}{sf("war", "Гарантия на ремонт", "90 дней")}{sf("copyPct", "Аналог дешевле оригинала: цена аналога, % от оригинала", "55", true)}</div>
        <label className="fld">Сноска под ценой<textarea className="in" rows={2} value={st.note || ""} onChange={(e) => update(r => { r.set.note = e.target.value })} /></label>
      </Card>

      <Card title="Поломки" right={<Tabs value={dv} onChange={setDv} label="Устройство" items={Object.keys(DEVN).filter(k => R.dev[k]).concat(Object.keys(R.dev).filter(k => !DEVN[k])).map(k => [k, DEVN[k] || k])} />}>
        <p className="muted">Название и симптом видит покупатель. «Есть аналог» — показывать выбор «Оригинал / Аналог».</p>
        <div className="tbl-w"><table>
          <thead><tr><th>Поломка</th><th>Симптом для покупателя</th><th>Срок</th><th>Есть аналог</th><th></th></tr></thead>
          <tbody>{T.works.map((w, i) => (
            <tr key={w.k}>
              <td><input className="in" style={{ minWidth: 170 }} value={w.n} onChange={(e) => update(r => { r.dev[dv].works[i].n = e.target.value })} aria-label="Поломка" /></td>
              <td><input className="in" style={{ minWidth: 300, width: "100%" }} value={w.sym} onChange={(e) => update(r => { r.dev[dv].works[i].sym = e.target.value })} aria-label="Симптом" /></td>
              <td><input className="in" style={{ minWidth: 140 }} value={w.time} onChange={(e) => update(r => { r.dev[dv].works[i].time = e.target.value })} aria-label="Срок" /></td>
              <td><input type="checkbox" className="chk" checked={!!w.q} onChange={(e) => update(r => { r.dev[dv].works[i].q = e.target.checked ? 1 : 0 })} aria-label="Есть аналог" /></td>
              <td><button className="btn sm ghost danger" disabled={T.works.length <= 1} title={T.works.length <= 1 ? "Должна остаться хотя бы одна поломка" : undefined} onClick={() => window.confirm(`Удалить поломку «${w.n}»? Её цены по всем моделям тоже удалятся.`) && removeWork(i)}>Удалить</button></td>
            </tr>
          ))}</tbody>
        </table></div>
        <button className="btn" style={{ alignSelf: "flex-start" }} onClick={addWork}>Добавить поломку</button>
      </Card>

      <Card title={`Цены: ${DEVN[dv] || dv}`} right={<Row><input className="in" style={{ width: 110 }} placeholder="+5 или −10" value={bulk} onChange={(e) => setBulk(e.target.value)} aria-label="Изменить все цены, %" /><button className="btn" onClick={applyBulk}>Изменить все на %</button></Row>}>
        <p className="muted">Цена оригинальной детали, ₽. 0 — «по итогам диагностики». Цена аналога считается автоматически ({st.copyPct}% от оригинала).</p>
        <div className="tbl-w"><table className="rp-mx">
          <thead><tr><th>Модель</th>{T.works.map(w => <th className="num" key={w.k}>{w.n}</th>)}<th></th></tr></thead>
          <tbody>{T.models.map((m, mi) => { const row = T.prices[m] || {}; return (
            <tr key={mi}>
              <td><input className="in" style={{ minWidth: 170 }} defaultValue={m} key={m + mi}
                onBlur={(e) => { const nv = e.target.value.trim(); if (nv && nv !== m) update(r => { const d = r.dev[dv]; d.models[mi] = nv; d.prices[nv] = d.prices[m] || {}; delete d.prices[m] }, true) }} aria-label="Модель" /></td>
              {T.works.map(w => <td className="num" key={w.k}><input className="in pin" style={{ width: 92 }} inputMode="numeric" value={row[w.k] || 0} aria-label={`${m} — ${w.n}`} onChange={(e) => update(r => { (r.dev[dv].prices[m] = r.dev[dv].prices[m] || {})[w.k] = Number(e.target.value.replace(/\D/g, "")) || 0 })} /></td>)}
              <td><button className="btn sm ghost danger" onClick={() => window.confirm("Удалить модель?") && update(r => { const d = r.dev[dv]; d.models.splice(mi, 1); delete d.prices[m] }, true)}>Удалить</button></td>
            </tr>) })}</tbody>
        </table></div>
        <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => update(r => { const d = r.dev[dv]; const n = `Новая модель ${d.models.length + 1}`; d.models.push(n); d.prices[n] = Object.fromEntries(d.works.map(w => [w.k, 0])) }, true)}>+ Модель</button>
      </Card>
    </>
  )
}
