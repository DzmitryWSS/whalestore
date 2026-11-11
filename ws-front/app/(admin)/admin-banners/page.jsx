"use client"
import { Card, Loading, Pill, Toggle, dateVal, useEntityList } from "@/components/admin/kit"

const stat = (b) => {
  const t = new Date().toISOString().slice(0, 10)
  if (!b.on) return ["Выключена", "mute"]
  if (b.from && dateVal(b.from) > t) return ["Запланирована", "acc"]
  if (b.to && dateVal(b.to) < t) return ["Завершена", "mute"]
  return ["Идёт", "ok"]
}

export default function Banners() {
  const { list, loading, patch, add, remove } = useEntityList("/campaign")
  if (loading || !list) return <Loading />
  return (
    <Card title="Акции и баннеры">
      <p className="muted">«Главный экран» — плашка над заголовком на главной (показывается одна, первая идущая). «Страница акций» — карточки в разделе «Акции». Включаются и выключаются сами по датам.</p>
      <div className="tbl-w"><table>
        <thead><tr><th>Заголовок и текст</th><th>Где</th><th>Ссылка</th><th>С</th><th>По</th><th>Статус</th><th>Вкл.</th><th></th></tr></thead>
        <tbody>{list.map(b => { const s = stat(b); return (
          <tr key={b.id}>
            <td><input className="in" style={{ minWidth: 220 }} value={b.title} onChange={(e) => patch(b.id, { title: e.target.value })} aria-label="Заголовок" /><br /><input className="in" style={{ minWidth: 220, marginTop: 6 }} value={b.text} placeholder="Подзаголовок" onChange={(e) => patch(b.id, { text: e.target.value })} aria-label="Текст" /></td>
            <td><select className="sel" value={b.place} onChange={(e) => patch(b.id, { place: e.target.value }, true)} aria-label="Где"><option value="HERO">Главный экран</option><option value="PROMO">Страница акций</option></select></td>
            <td><input className="in" style={{ width: 170 }} placeholder="/catalog/…" value={b.link} onChange={(e) => patch(b.id, { link: e.target.value })} aria-label="Ссылка" /></td>
            <td><input className="in" type="date" style={{ width: 145 }} value={dateVal(b.from)} onChange={(e) => patch(b.id, { from: e.target.value || null }, true)} aria-label="С" /></td>
            <td><input className="in" type="date" style={{ width: 145 }} value={dateVal(b.to)} onChange={(e) => patch(b.id, { to: e.target.value || null }, true)} aria-label="По" /></td>
            <td><Pill kind={s[1]}>{s[0]}</Pill></td>
            <td><Toggle checked={b.on} onChange={(v) => patch(b.id, { on: v }, true)} label="Включена" /></td>
            <td><button className="btn sm ghost danger" onClick={() => window.confirm("Удалить акцию?") && remove(b.id)}>Удалить</button></td>
          </tr>) })}</tbody>
      </table></div>
      <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => add({ title: "Новая акция", text: "", link: "", place: "PROMO", on: false })}>+ Акция</button>
    </Card>
  )
}
