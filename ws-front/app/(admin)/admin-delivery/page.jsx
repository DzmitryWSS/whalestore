"use client"
import { Card, Loading, Toggle, useSetting } from "@/components/admin/kit"
import { dlvDefaults } from "@/lib/site-services"

// until something is saved, the admin shows the ways the site offers (lib/services-data.js: courier 690, pickup, СДЭК)
const SEED = dlvDefaults()

export default function Delivery() {
  const { value: saved, loading, update: update0 } = useSetting("delivery", SEED)
  if (loading || !saved) return <Loading />
  // an empty answer means nothing is saved yet: show the site's ways; the first edit saves the whole list
  const d = Array.isArray(saved) && saved.length ? saved : SEED
  const update = (fn, imm) => update0(s => { if (!s.length) s.push(...JSON.parse(JSON.stringify(SEED))); return fn(s) ?? s }, imm)
  return (
    <Card title="Способы получения">
      <p className="muted">Показываются в корзине и при оформлении. «От» — цена показывается как «от 690 ₽».</p>
      <div className="tbl-w"><table>
        <thead><tr><th>Название</th><th>Описание</th><th className="num">Цена, ₽</th><th>«от»</th><th>Вкл.</th></tr></thead>
        <tbody>{d.map((x, i) => (
          <tr key={x.k}>
            <td><input className="in" style={{ minWidth: 200 }} value={x.n} onChange={(e) => update(s => { s[i].n = e.target.value })} aria-label="Название" /></td>
            <td><input className="in" style={{ minWidth: 240, width: "100%" }} value={x.d} onChange={(e) => update(s => { s[i].d = e.target.value })} aria-label="Описание" /></td>
            <td className="num"><input className="in pin" style={{ width: 90 }} inputMode="numeric" value={x.price} onChange={(e) => update(s => { s[i].price = Number(e.target.value.replace(/\D/g, "")) || 0 })} aria-label="Цена" /></td>
            <td><input type="checkbox" className="chk" checked={!!x.from} onChange={(e) => update(s => { s[i].from = e.target.checked })} aria-label="Цена от" /></td>
            <td><Toggle checked={x.on} onChange={(v) => update(s => { s[i].on = v })} label="Включён" /></td>
          </tr>
        ))}</tbody>
      </table></div>
      <span className="hint">Цена 0 ₽ — «Бесплатно». Для СДЭК стоимость считается по тарифу при оформлении.</span>
    </Card>
  )
}
