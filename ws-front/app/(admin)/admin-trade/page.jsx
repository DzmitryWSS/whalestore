"use client"
import { useEffect, useState } from "react"
import { Card, Loading, Row, Tabs, useSetting } from "@/components/admin/kit"
import { fromCalculator, hasTradein } from "@/lib/tradein-source"

const ORDER = ["iphone", "ipad", "mac", "watch", "airpods", "samsung", "android", "other"]
const byOrder = (keys) => [...keys].sort((a, b) => (ORDER.indexOf(a) + 100) % 100 - (ORDER.indexOf(b) + 100) % 100)

export default function Trade() {
  const [tab, setTab] = useState("iphone")
  const { value: saved, loading, update: update0 } = useSetting("tradein", {})
  // nothing saved yet: the calculator on the site reads the Google Sheet, so the admin shows the same amounts. They are saved (and the site
  // switches to the admin's values) with the first edit, not by just opening the page.
  const [seed, setSeed] = useState(null)
  const empty = !loading && !hasTradein(saved)
  useEffect(() => {
    if (!empty || seed) return
    fetch("/api/trade-in/data").then(r => r.json()).then(l => setSeed(fromCalculator(l))).catch(() => setSeed({}))
  }, [empty, seed])
  const update = (fn, imm) => update0(s => { if (!hasTradein(s) && seed) Object.assign(s, JSON.parse(JSON.stringify(seed))); return fn(s) ?? s }, imm)
  const ti = empty ? seed : saved
  if (loading || !ti) return <Loading />
  if (!Object.keys(ti).length) return <Card title="Максимальная сумма зачёта"><p className="muted">Не удалось получить суммы с сайта. Обновите страницу.</p></Card>
  const t = ti[tab] || { n: tab, m: [] }
  const mems = []
  t.m.forEach(r => Object.keys(r.v).forEach(k => { if (!mems.includes(k)) mems.push(k) }))
  mems.sort((a, b) => a - b)
  const ml = (k) => (tab === "watch" ? `${k} мм` : +k >= 1024 ? `${+k / 1024} ТБ` : `${k} ГБ`)

  return (
    <Card title="Максимальная сумма зачёта" right={<Tabs value={tab} onChange={setTab} label="Категория" items={byOrder(Object.keys(ti)).map(k => [k, ti[k].n])} />}>
      <p className="muted">Эти суммы видит покупатель в калькуляторе трейд-ина на сайте как «Ваша выгода до…». Пустая ячейка — такой версии нет.</p>
      {empty && <p className="hint">Сейчас суммы берутся из таблицы Google. После первого изменения здесь сайт перейдёт на значения из админки.</p>}
      <div className="tbl-w"><table>
        <thead><tr><th>Модель</th>{mems.map(k => <th className="num" key={k}>{ml(k)}</th>)}<th></th></tr></thead>
        <tbody>{t.m.map((r, i) => (
          <tr key={i}>
            <td><input className="in" style={{ minWidth: 200 }} value={r.n} onChange={(e) => update(s => { s[tab].m[i].n = e.target.value })} aria-label="Модель" /></td>
            {mems.map(k => (
              <td className="num" key={k}><input className="in pin" style={{ width: 96 }} inputMode="numeric" placeholder="—" value={r.v[k] != null ? r.v[k] : ""} aria-label={`${r.n} ${ml(k)}`}
                onChange={(e) => update(s => { const v = e.target.value.replace(/\D/g, ""); if (v === "") delete s[tab].m[i].v[k]; else s[tab].m[i].v[k] = Number(v) })} /></td>
            ))}
            <td><button className="btn sm ghost danger" onClick={() => window.confirm("Удалить модель?") && update(s => { s[tab].m.splice(i, 1) }, true)}>Удалить</button></td>
          </tr>
        ))}</tbody>
      </table></div>
      <Row><button className="btn" onClick={() => update(s => { const first = s[tab].m[0]; const v = {}; Object.keys(first?.v || {}).forEach(k => { v[k] = 0 }); s[tab].m.unshift({ n: "Новая модель", v }) }, true)}>+ Модель</button></Row>
    </Card>
  )
}
