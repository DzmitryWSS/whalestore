"use client"
import { Card, Loading, Pill, Toggle, dateVal, useEntityList } from "@/components/admin/kit"

export default function Promos() {
  const { list, loading, patch, add, remove } = useEntityList("/promo")
  if (loading || !list) return <Loading />
  const today = new Date().toISOString().slice(0, 10)
  return (
    <Card title="Промокоды">
      <p className="muted">Покупатель вводит код в корзине. «От суммы» — минимальная сумма заказа. Пустая дата — бессрочно, лимит 0 — без ограничения.</p>
      <div className="tbl-w"><table>
        <thead><tr><th>Код</th><th>Скидка</th><th className="num">Размер</th><th className="num">От суммы, ₽</th><th>Действует до</th><th className="num">Лимит</th><th className="num">Использован</th><th>Вкл.</th><th></th></tr></thead>
        <tbody>{list.map(x => (
          <tr key={x.id}>
            <td><input className="in" style={{ width: 130, textTransform: "uppercase" }} value={x.code} onChange={(e) => patch(x.id, { code: e.target.value.toUpperCase() })} aria-label="Код" /></td>
            <td><select className="sel" style={{ width: 70 }} value={x.type} onChange={(e) => patch(x.id, { type: e.target.value }, true)} aria-label="Тип"><option value="RUB">₽</option><option value="PCT">%</option></select></td>
            <td className="num"><input className="in pin" style={{ width: 80 }} inputMode="numeric" value={x.value} onChange={(e) => patch(x.id, { value: Number(e.target.value.replace(/\D/g, "")) || 0 })} aria-label="Размер" /></td>
            <td className="num"><input className="in pin" style={{ width: 100 }} inputMode="numeric" value={x.minSum} onChange={(e) => patch(x.id, { minSum: Number(e.target.value.replace(/\D/g, "")) || 0 })} aria-label="От суммы" /></td>
            <td><input className="in" type="date" style={{ width: 150 }} value={dateVal(x.until)} onChange={(e) => patch(x.id, { until: e.target.value || null }, true)} aria-label="Действует до" />{x.until && dateVal(x.until) < today && <><br /><Pill kind="bad">истёк</Pill></>}</td>
            <td className="num"><input className="in pin" style={{ width: 70 }} inputMode="numeric" value={x.limit} onChange={(e) => patch(x.id, { limit: Number(e.target.value.replace(/\D/g, "")) || 0 })} aria-label="Лимит" /></td>
            <td className="num">{x.used}</td>
            <td><Toggle checked={x.on} onChange={(v) => patch(x.id, { on: v }, true)} label="Включён" /></td>
            <td><button className="btn sm ghost danger" onClick={() => window.confirm("Удалить промокод?") && remove(x.id)}>Удалить</button></td>
          </tr>
        ))}</tbody>
      </table></div>
      <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => add({ code: "CODE" + Math.floor(Math.random() * 900 + 100), type: "RUB", value: 500, minSum: 0, limit: 0, on: true })}>+ Промокод</button>
    </Card>
  )
}
