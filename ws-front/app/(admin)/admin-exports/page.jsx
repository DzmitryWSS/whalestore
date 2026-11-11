"use client"
import { useState } from "react"
import { Card, Field, Loading, Row, Select, Toggle, api, rub, save, useFetch, useSetting } from "@/components/admin/kit"

export default function Exports() {
  const { value: ex, loading, update } = useSetting("exports", { avito: { on: false, url: "", items: {}, log: [] }, yb: { on: false, mode: "test", url: "", maxDrop: 20, maxPrice: 30, log: [] } })
  const { data: used } = useFetch("/used/admin/all")
  const [res, setRes] = useState("")
  if (loading || !ex || !used) return <Loading />
  const A = ex.avito, Y = ex.yb
  const on = used.filter(u => A.items?.[u.id] !== false && u.inStock).length

  const runAvito = () => save(() => api.post("/exports/avito/run"), "Выгружено").then(r => { setRes(`Выгружено объявлений: ${r.data.count}`); update(e => { e.avito.last = r.data.last }) }).catch(() => { })
  const checkYb = () => save(() => api.post("/exports/yb/check"), "Фид проверен").then(r => setRes(r.data.message)).catch(() => { })

  return (
    <>
      <div className="grid2">
        <Card title="Авито — Б/У техника" right={<Toggle checked={A.on} onChange={(v) => update(e => { e.avito.on = v }, true)} label="Выгрузка включена" />}>
          <p className="muted">Объявления по Б/У создаются и обновляются автоматически через автозагрузку Авито: цена, фото, состояние, описание. Проданное снимается само.</p>
          <label className="fld">Ссылка на файл для Авито (вставьте в личный кабинет Авито → Автозагрузка)<input className="in mono" readOnly value={A.url} onFocus={(e) => e.target.select()} /></label>
          <div className="tbl-w"><table>
            <thead><tr><th>Устройство</th><th className="num">Цена</th><th>На Авито</th></tr></thead>
            <tbody>{used.map(u => <tr key={u.id}><td>{`${u.name} ${u.memory}`}{u.inStock ? "" : <> <span className="pill mute">снят</span></>}</td><td className="num">{rub(u.price)}</td><td><Toggle checked={A.items?.[u.id] !== false} onChange={(v) => update(e => { (e.avito.items = e.avito.items || {})[u.id] = v }, true)} label="Выгружать на Авито" /></td></tr>)}</tbody>
          </table></div>
          <Row><button className="btn pri" disabled={!A.on} onClick={runAvito}>Выгрузить сейчас ({on})</button><span className="hint">{A.last ? `Последняя выгрузка: ${A.last}` : "Ещё не выгружали"}</span></Row>
        </Card>

        <Card title="Яндекс Бизнес — товары" right={<Toggle checked={Y.on} onChange={(v) => update(e => { e.yb.on = v }, true)} label="Фид включён" />}>
          <p className="muted">Яндекс Бизнес сам перечитывает фид по ссылке. Сервис проверяет фид перед публикацией и не даст случайно стереть товары с карточки на Картах.</p>
          <label className="fld">Ссылка на фид (Яндекс Бизнес → Продвижение → Материалы → Товары и услуги)<input className="in mono" readOnly value={Y.url} onFocus={(e) => e.target.select()} /></label>
          <div className="grid2">
            <Field label="Режим"><Select value={Y.mode} onChange={(v) => update(e => { e.yb.mode = v }, true)} options={[["test", "TEST — только показать изменения"], ["auto", "AUTO — публиковать сразу"]]} /></Field>
            <Field label="Не публиковать, если пропало больше, %"><input className="in" inputMode="numeric" value={Y.maxDrop} onChange={(e) => update(x => { x.yb.maxDrop = Number(e.target.value.replace(/\D/g, "")) || 0 })} /></Field>
            <Field label="…или цена изменилась больше чем на, %"><input className="in" inputMode="numeric" value={Y.maxPrice} onChange={(e) => update(x => { x.yb.maxPrice = Number(e.target.value.replace(/\D/g, "")) || 0 })} /></Field>
          </div>
          <Row><button className="btn pri" disabled={!Y.on} onClick={checkYb}>Проверить фид сейчас</button><span className="hint">{Y.last ? `Последняя проверка: ${Y.last}` : "Ещё не проверяли"}</span></Row>
          {res && <span className="hint">{res}</span>}
          {Y.log?.length > 0 && <div className="log">{Y.log.slice(0, 6).map((l, i) => <div key={i}><time>{l.t}</time><span>{l.s}</span></div>)}</div>}
        </Card>
      </div>
    </>
  )
}
