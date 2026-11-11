"use client"
import { useRef, useState } from "react"
import { Card, Empty, Loading, Pill, Row, Toggle, api, plural, save, useFetch } from "@/components/admin/kit"
import { useAdminUi } from "@/components/store/use-admin-ui"

const BASE = "/sections/admin"
const num = (n, f) => `${n} ${plural(n, f)}`
const GOODS = ["товар", "товара", "товаров"]

// a row you can drag by ⋮⋮ (desktop) or move with ↑↓ (mobile)
function SortRows({ items, onMove, render }) {
  const [drag, setDrag] = useState(null)
  return (
    <ol className="sortl">
      {items.map((it, i) => (
        <li key={it.id} className={`sorti${it.hidden ? " off" : ""}`} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()}
          onDrop={() => { if (drag != null && drag !== i) onMove(drag, i); setDrag(null) }} style={{ flexWrap: "wrap", gap: 8 }}>
          <span className="grip" aria-hidden="true">⋮⋮</span><span className="pos">{i + 1}</span>
          {render(it, i)}
          <button className="mv" aria-label="Выше" disabled={i === 0} onClick={() => onMove(i, i - 1)}>↑</button>
          <button className="mv" aria-label="Ниже" disabled={i === items.length - 1} onClick={() => onMove(i, i + 1)}>↓</button>
        </li>
      ))}
    </ol>
  )
}

// text field that saves by itself (debounced), adresses are saved on leave
function Auto({ value, onSave, delay = 600, onBlurOnly, ...p }) {
  const [v, setV] = useState(value ?? "")
  const [prev, setPrev] = useState(value)
  const t = useRef(null)
  if (value !== prev) { setPrev(value); setV(value ?? "") } // server value changed (reload / rollback)
  const commit = (x) => { clearTimeout(t.current); if (x !== (value ?? "")) onSave(x) }
  return <input className="in" {...p} value={v}
    onChange={(e) => { setV(e.target.value); if (!onBlurOnly) { clearTimeout(t.current); useAdminUi.getState().setSaving(); t.current = setTimeout(() => commit(e.target.value), delay) } }}
    onBlur={() => commit(v)} />
}

export default function Sections() {
  const { data: tree, setData, loading, reload } = useFetch(BASE)
  const [open, setOpen] = useState(null)
  const [newCat, setNewCat] = useState("")
  const [newSub, setNewSub] = useState("")
  const [note, setNote] = useState({})
  if (loading || !tree) return <Loading />

  const run = (fn, ok) => save(fn, ok).then(r => r).catch(() => { reload(); return null })
  const mapCat = (id, f) => setData(l => l.map(c => (c.id === id ? { ...c, ...f(c) } : c)))
  const mapSub = (cid, sid, body) => mapCat(cid, c => ({ subgroups: c.subgroups.map(s => (s.id === sid ? { ...s, ...body } : s)) }))

  const patchCat = async (c, body) => {
    mapCat(c.id, () => body)
    const r = await run(() => api.patch(`${BASE}/categories/${c.id}`, body))
    if (r && body.slug !== undefined) mapCat(c.id, () => ({ slug: r.data.slug }))
  }
  const patchSub = async (c, s, body) => {
    mapSub(c.id, s.id, body)
    const r = await run(() => api.patch(`${BASE}/subgroups/${s.id}`, body))
    if (r && body.slug !== undefined) mapSub(c.id, s.id, { slug: r.data.slug })
  }
  const moveCat = (f, t) => {
    const ids = tree.map(c => c.id); const [x] = ids.splice(f, 1); ids.splice(t, 0, x)
    setData(l => ids.map(id => l.find(c => c.id === id)))
    run(() => api.put(`${BASE}/categories/order`, { ids }))
  }
  const moveSub = (c, f, t) => {
    const ids = c.subgroups.map(s => s.id); const [x] = ids.splice(f, 1); ids.splice(t, 0, x)
    mapCat(c.id, () => ({ subgroups: ids.map(id => c.subgroups.find(s => s.id === id)) }))
    run(() => api.put(`${BASE}/categories/${c.id}/subgroups/order`, { ids }))
  }
  const addCat = async () => {
    if (!newCat.trim()) return
    const r = await run(() => api.post(`${BASE}/categories`, { name: newCat.trim() }), "Раздел добавлен")
    if (r) { setNewCat(""); reload() }
  }
  const delCat = async (c) => {
    if (!window.confirm(`Удалить раздел «${c.name}»${c.subgroups.length ? ` вместе с его подгруппами (${c.subgroups.length})` : ""}?`)) return
    const r = await save(() => api.delete(`${BASE}/categories/${c.id}`), "Раздел удалён").catch(() => null)
    if (r) setData(l => l.filter(x => x.id !== c.id))
  }
  const addSub = async (c) => {
    if (!newSub.trim()) return
    const r = await run(() => api.post(`${BASE}/categories/${c.id}/subgroups`, { name: newSub.trim() }), "Подгруппа добавлена")
    if (r) { setNewSub(""); reload() }
  }
  const delSub = async (c, s) => {
    if (!window.confirm(`Удалить подгруппу «${s.name}»? ${s.count ? `Товары (${s.count}) останутся в разделе «${c.name}», но без подгруппы.` : ""}`)) return
    const r = await run(() => api.delete(`${BASE}/subgroups/${s.id}`), "Подгруппа удалена")
    if (r) reload()
  }
  const autofill = async (c) => {
    const r = await run(() => api.post(`${BASE}/categories/${c.id}/autofill`), "Товары разложены")
    if (r) { setNote(n => ({ ...n, [c.id]: `Разложено: ${r.data.assigned}. Не подошли под слова автоподбора: ${r.data.left}.` })); reload() }
  }

  return (
    <>
      <p className="hint" style={{ margin: 0 }}>Здесь называются разделы каталога и их вкладки на сайте (меню, фильтры, хлебные крошки). Переименование ничего не ломает: товары привязаны к подгруппе, а не к её названию. Всё сохраняется сразу.</p>

      <Card title="Разделы" right={<Pill kind="acc">{tree.length}</Pill>}>
        <p className="muted">Перетаскивайте строки за ⋮⋮ или двигайте стрелками ↑↓. Выключенный раздел не показывается на сайте.</p>
        <SortRows items={tree} onMove={moveCat} render={(c) => (
          <>
            <Auto aria-label="Название раздела" value={c.name} style={{ flex: "1 1 180px", minWidth: 140 }} onSave={(name) => name.trim() ? patchCat(c, { name }) : reload()} />
            <span className="muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{num(c.count, GOODS)}{c.noSub && c.subgroups.length ? ` · без подгруппы: ${c.noSub}` : ""}</span>
            <Toggle checked={!c.hidden} onChange={(v) => patchCat(c, { hidden: !v })} label={`Показывать раздел ${c.name}`} />
            <button className="btn sm" aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)}>{open === c.id ? "Свернуть" : `Подгруппы (${c.subgroups.length})`}</button>
            <button className="btn sm ghost danger" onClick={() => delCat(c)}>Удалить</button>
            {open === c.id && (
              <div style={{ flexBasis: "100%", display: "grid", gap: 12, paddingTop: 8 }}>
                <label className="fld" style={{ maxWidth: 420 }}>Адрес на сайте
                  {c.locked
                    ? <span className="hint">/{c.slug === "aksessuary" ? "accessories" : `catalog/${c.slug}`} — адрес используется в коде сайта и не меняется</span>
                    : <Auto onBlurOnly aria-label="Адрес раздела" value={c.slug || ""} placeholder="chekhly" onSave={(slug) => patchCat(c, { slug })} />}
                  {!c.locked && <span className="hint">/catalog/{c.slug}. При смене адреса старый автоматически переадресуется на новый (301)</span>}
                  <span className="hint">Адрес вкладки: {c.slug === "aksessuary" ? "/accessories" : `/catalog/${c.slug}`}/<i>адрес подгруппы</i></span>
                </label>
                <label className="fld" style={{ maxWidth: 420 }}>Название вкладки «Все»
                  <Auto aria-label="Название вкладки Все" value={c.allLabel || ""} placeholder={`Все (например «Все ${c.name.toLowerCase()}»)`} onSave={(allLabel) => patchCat(c, { allLabel })} />
                </label>

                <div>
                  <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>Так вкладки выглядят на сайте</div>
                  <div className="chips" aria-hidden="true">
                    <span className="chip" aria-pressed="true">{c.allLabel || "Все"}</span>
                    {c.subgroups.filter(s => !s.hidden).map(s => <span key={s.id} className="chip">{s.name}</span>)}
                  </div>
                </div>

                <Row between>
                  <b>Подгруппы (вкладки)</b>
                  <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    {c.noSub > 0 && <span className="muted" style={{ fontSize: 13 }}>Без подгруппы: {c.noSub}</span>}
                    <button className="btn sm" disabled={!c.subgroups.length || !c.noSub} onClick={() => autofill(c)}>Разложить товары без подгруппы</button>
                  </span>
                </Row>
                {note[c.id] && <p className="hint" style={{ margin: 0 }}>{note[c.id]}</p>}
                {c.subgroups.length ? (
                  <SortRows items={c.subgroups} onMove={(f, t) => moveSub(c, f, t)} render={(s) => (
                    <>
                      <Auto aria-label="Название подгруппы" value={s.name} style={{ flex: "1 1 160px", minWidth: 120 }} onSave={(name) => name.trim() ? patchSub(c, s, { name }) : reload()} />
                      <span className="muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{num(s.count, GOODS)}</span>
                      <Toggle checked={!s.hidden} onChange={(v) => patchSub(c, s, { hidden: !v })} label={`Показывать подгруппу ${s.name}`} />
                      <button className="btn sm ghost danger" onClick={() => delSub(c, s)}>Удалить</button>
                      <div style={{ flexBasis: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
                        <label className="fld">Адрес вкладки (после /{c.slug === "aksessuary" ? "accessories" : `catalog/${c.slug}`}/)
                          <Auto onBlurOnly aria-label="Адрес подгруппы" value={s.slug} onSave={(slug) => slug.trim() ? patchSub(c, s, { slug }) : reload()} />
                        </label>
                        <label className="fld">Слова для автоподбора (через запятую)
                          <Auto aria-label="Слова для автоподбора" value={s.keywords} placeholder="чехол, case, бампер" onSave={(keywords) => patchSub(c, s, { keywords })} />
                        </label>
                      </div>
                    </>
                  )} />
                ) : <Empty>Подгрупп пока нет — раздел показывается без вкладок.</Empty>}

                <Row>
                  <input className="in" style={{ flex: "1 1 200px" }} placeholder="Новая подгруппа, например «Чехлы»" value={open === c.id ? newSub : ""} onChange={(e) => setNewSub(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSub(c)} />
                  <button className="btn pri" onClick={() => addSub(c)} disabled={!newSub.trim()}>Добавить подгруппу</button>
                </Row>
                <p className="hint" style={{ margin: 0 }}>Новый товар сам попадает в подгруппу по этим словам; вручную подгруппу можно выбрать в карточке товара. При удалении подгруппы товары остаются в разделе.</p>
              </div>
            )}
          </>
        )} />
        <Row style={{ marginTop: 8 }}>
          <input className="in" style={{ flex: "1 1 220px" }} placeholder="Новый раздел, например «Игровые приставки»" value={newCat} onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCat()} />
          <button className="btn pri" onClick={addCat} disabled={!newCat.trim()}>Добавить раздел</button>
        </Row>
      </Card>
    </>
  )
}
