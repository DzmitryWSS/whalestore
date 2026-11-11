"use client"
import { Card, Loading, Toggle, useSetting } from "@/components/admin/kit"
import { svcDefaults } from "@/lib/site-services"

// until something is saved, the admin shows the services the site offers (lib/services-data.js)
const SEED = svcDefaults()

export default function Svc() {
  const { value: saved, loading, update: update0 } = useSetting("svc", SEED)
  if (loading || !saved) return <Loading />
  // the API answers [] while nothing is saved: show the site's services; the first edit saves the whole list
  const svc = Array.isArray(saved) && saved.length ? saved : SEED
  const update = (fn, imm) => update0(s => { if (!s.length) s.push(...JSON.parse(JSON.stringify(SEED))); return fn(s) ?? s }, imm)
  return (
    <Card title="Настроим устройство для вас">
      <p className="muted">Услуги, которые покупатель может добавить к заказу на сайте.</p>
      <div className="tbl-w"><table>
        <thead><tr><th>Услуга</th><th>Описание</th><th className="num">Цена, ₽</th><th>Только iPad</th><th>Показывать</th><th></th></tr></thead>
        <tbody>{svc.map((x, i) => (
          <tr key={x.k || i}>
            <td><input className="in" style={{ minWidth: 220 }} value={x.n} onChange={(e) => update(s => { s[i].n = e.target.value })} aria-label="Название" /></td>
            <td><input className="in" style={{ minWidth: 280, width: "100%" }} value={x.d} onChange={(e) => update(s => { s[i].d = e.target.value })} aria-label="Описание" /></td>
            <td className="num">{x.pct != null
              ? <><span className="row" style={{ gap: 6, justifyContent: "flex-end", flexWrap: "nowrap" }}><input className="in pin" style={{ width: 64 }} inputMode="numeric" value={x.pct} onChange={(e) => update(s => { s[i].pct = Number(e.target.value.replace(/\D/g, "")) || 0 })} aria-label="Процент от цены" />%</span><span className="hint">от цены устройства</span></>
              : <input className="in pin" style={{ width: 90 }} inputMode="numeric" value={x.p} onChange={(e) => update(s => { s[i].p = Number(e.target.value.replace(/\D/g, "")) || 0 })} aria-label="Цена" />}</td>
            <td><input type="checkbox" className="chk" checked={!!x.ipad} onChange={(e) => update(s => { s[i].ipad = e.target.checked })} aria-label="Только для iPad" /></td>
            <td><Toggle checked={x.on} onChange={(v) => update(s => { s[i].on = v })} label="Показывать" /></td>
            <td><button className="btn sm ghost danger" onClick={() => window.confirm("Удалить услугу?") && update(s => { s.splice(i, 1) }, true)}>Удалить</button></td>
          </tr>
        ))}</tbody>
      </table></div>
      <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => update(s => { s.push({ k: "s" + Date.now().toString(36), n: "Новая услуга", d: "", p: 0, on: true, ipad: false }) }, true)}>+ Услуга</button>
      <span className="hint">Цена 0 ₽ показывается на сайте как «Бесплатно». Дополнительная гарантия считается в процентах от цены устройства и предлагается в карточке товара и после добавления в корзину.</span>
    </Card>
  )
}
