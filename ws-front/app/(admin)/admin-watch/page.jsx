"use client"
import { Card, Loading, Pill, api, digits, save, useFetch } from "@/components/admin/kit"

export default function Watch() {
  const { data, setData, loading } = useFetch("/watch")
  if (loading || !data) return <Loading />
  const groups = {}
  data.forEach(w => { const k = `${w.kind}|${w.productName}|${w.variant}`; (groups[k] = groups[k] || []).push(w) })

  const markAll = async (g) => {
    const open = g.filter(w => !w.done)
    await save(() => Promise.all(open.map(w => api.patch(`/watch/${w.id}`, { done: true }))), "Отмечено")
    setData(l => l.map(w => (open.some(o => o.id === w.id) ? { ...w, done: true } : w)))
  }

  return (
    <Card title="Ждут товар или снижения цены">
      <p className="muted">Покупатели нажали «Сообщить о поступлении» или «Сообщить о снижении цены». Когда товар появился — свяжитесь с ними (кнопки WhatsApp рядом с телефоном) и отметьте группу как отправленную.</p>
      {Object.keys(groups).length ? (
        <div className="tbl-w"><table>
          <thead><tr><th>Товар</th><th>Что ждут</th><th className="num">Человек</th><th>Телефоны</th><th></th></tr></thead>
          <tbody>{Object.entries(groups).map(([k, g]) => {
            const w = g[0]; const left = g.filter(x => !x.done).length
            return (
              <tr key={k}>
                <td><b>{w.productName}</b><br /><span className="hint">{w.variant || "любой вариант"}</span></td>
                <td>{w.kind === "STOCK" ? "Поступление" : "Снижение цены"}</td>
                <td className="num">{left} / {g.length}</td>
                <td className="hint">{g.map(x => <div key={x.id}>{x.phone}{x.done ? " ✓" : ""} {digits(x.phone).length >= 11 && <a href={`https://wa.me/${digits(x.phone)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</div>)}</td>
                <td>{left ? <button className="btn sm pri" onClick={() => markAll(g)}>Отметить: сообщили всем</button> : <Pill kind="ok">Отправлено</Pill>}</td>
              </tr>
            )
          })}</tbody>
        </table></div>
      ) : <p className="muted">Подписок нет.</p>}
    </Card>
  )
}
