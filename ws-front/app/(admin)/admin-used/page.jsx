"use client"
import { useEffect, useMemo, useState } from "react"
import { Card, Drawer, Loading, Pill, Row, Toggle, api, plural, rub, save, useFetch } from "@/components/admin/kit"
import { NEXT_PUBLIC_URL } from "@/http/axios"
import { AddProduct } from "../admin-product/add"
import { EditProduct } from "../admin-product/edit-product"

const CONDS = ["Как новое", "Отличное", "Хорошее", "Удовлетворительное"]
const condKind = (c) => ({ "Как новое": "ok", "Отличное": "ok", "Хорошее": "acc", "Удовлетворительное": "warn" }[c] || "mute")
const batKind = (b) => (b >= 90 ? "ok" : b >= 85 ? "acc" : "warn")
const blank = { name: "", memory: "", color: "", hex: "#dde2ea", price: 0, condition: "Хорошее", battery: 90, kit: "Полный комплект", warranty: "3 месяца", inStock: true, note: "", photos: [], imei: "", serial: "", cost: 0, source: "" }
const img = (p) => (p.startsWith("http") ? p : `${NEXT_PUBLIC_URL}/${p}`)

function UsedForm({ item, onClose, onSaved }) {
  const [u, setU] = useState({ ...blank, ...item })
  const isNew = !item?.id
  const set = (k, v) => setU(x => ({ ...x, [k]: v }))
  const num = (k) => (e) => set(k, Number(e.target.value.replace(/\D/g, "")) || 0)

  const upload = async (files) => {
    for (const f of files) {
      const fd = new FormData(); fd.append("file", f)
      try { const r = await api.post("/upload/image", fd, { headers: { "Content-Type": "multipart/form-data" } }); setU(x => ({ ...x, photos: [...x.photos, r.data.path] })) }
      catch { /* shown by the top bar on next save */ }
    }
  }
  const submit = () => {
    if (!u.name.trim()) return
    const body = { name: u.name.trim(), memory: u.memory, color: u.color, hex: u.hex, price: u.price, condition: u.condition, battery: u.battery, kit: u.kit, warranty: u.warranty, inStock: u.inStock, note: u.note, photos: u.photos, imei: u.imei.replace(/\D/g, ""), serial: u.serial.trim().toUpperCase(), cost: u.cost || undefined, source: u.source }
    save(() => isNew ? api.post("/used", body) : api.patch(`/used/${u.id}`, body)).then(r => { onSaved(r.data); onClose() }).catch(() => { })
  }
  const remove = () => window.confirm("Удалить устройство?") && save(() => api.delete(`/used/${u.id}`), "Удалено").then(() => { onSaved(null, u.id); onClose() })

  return (
    <Drawer title={isNew ? "Новое б/у устройство" : `${u.name} ${u.memory}`} onClose={onClose}>
      <Card title="Устройство">
        <div className="grid2">
          <label className="fld">Модель<input className="in" value={u.name} onChange={(e) => set("name", e.target.value)} placeholder="iPhone 15 Pro" /></label>
          <label className="fld">Память<input className="in" value={u.memory} onChange={(e) => set("memory", e.target.value)} placeholder="256 ГБ" /></label>
          <label className="fld">Цвет<span className="row" style={{ gap: 6, flexWrap: "nowrap" }}><input type="color" value={/^#[0-9a-f]{6}$/i.test(u.hex) ? u.hex : "#dde2ea"} onChange={(e) => set("hex", e.target.value)} aria-label="Цвет образца" style={{ width: 36, height: 36, border: 0, background: "none", padding: 0 }} /><input className="in" style={{ flex: 1 }} value={u.color} onChange={(e) => set("color", e.target.value)} placeholder="Natural Titanium" /></span></label>
          <label className="fld">Цена, ₽<input className="in" inputMode="numeric" value={u.price || ""} onChange={num("price")} placeholder="69 990" /></label>
          <label className="fld">IMEI<input className="in mono" inputMode="numeric" value={u.imei || ""} onChange={(e) => set("imei", e.target.value)} placeholder="15 цифр" /></label>
          <label className="fld">Серийный номер<input className="in mono" value={u.serial || ""} onChange={(e) => set("serial", e.target.value)} placeholder="F2LXXXXXXX" /></label>
          <label className="fld">Закупили за, ₽ <span className="hint">(видно только в админке)</span><input className="in" inputMode="numeric" value={u.cost || ""} onChange={num("cost")} placeholder="55 000" /></label>
          <label className="fld">У кого куплен<input className="in" value={u.source || ""} onChange={(e) => set("source", e.target.value)} placeholder="Трейд-ин, заявка L-2039" /></label>
        </div>
        {u.cost > 0 && u.price > 0 && <span className="hint">Маржа: <b>{rub(u.price - u.cost)}</b> ({Math.round(((u.price - u.cost) / u.price) * 100)}%)</span>}
      </Card>
      <Card title="Состояние">
        <div className="tabs" role="radiogroup" aria-label="Состояние">{CONDS.map(c => <button key={c} type="button" onClick={() => set("condition", c)} aria-pressed={u.condition === c}>{c}</button>)}</div>
        <div className="grid2">
          <label className="fld">Ёмкость аккумулятора, %<input className="in" inputMode="numeric" value={u.battery || ""} onChange={(e) => set("battery", Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0))} placeholder="90" /></label>
          <label className="fld">Комплект<select className="sel" value={u.kit} onChange={(e) => set("kit", e.target.value)}>{["Полный комплект", "Коробка и кабель", "Только устройство"].map(k => <option key={k}>{k}</option>)}</select></label>
          <label className="fld">Гарантия магазина<select className="sel" value={u.warranty} onChange={(e) => set("warranty", e.target.value)}>{["1 месяц", "3 месяца", "6 месяцев"].map(k => <option key={k}>{k}</option>)}</select></label>
          <label className="fld">В продаже<span className="row" style={{ minHeight: 36 }}><Toggle checked={u.inStock} onChange={(v) => set("inStock", v)} label="В продаже" /></span></label>
        </div>
        <label className="fld">Комментарий для покупателя<textarea className="in" value={u.note} onChange={(e) => set("note", e.target.value)} placeholder="Например: заменён аккумулятор, есть царапина на корпусе" /></label>
      </Card>
      <Card title="Фото этого устройства">
        <div className="photos">
          {u.photos.map((src, i) => <span className="ph" key={src}><img src={img(src)} alt="" /><button type="button" className="x" aria-label="Удалить фото" onClick={() => setU(x => ({ ...x, photos: x.photos.filter((_, j) => j !== i) }))}>×</button></span>)}
          <label className="ph">+ Фото<input type="file" accept="image/*" multiple onChange={(e) => upload([...e.target.files])} /></label>
        </div>
        <span className="hint">Для б/у важны реальные фото: экран, корпус, скриншот состояния аккумулятора.</span>
      </Card>
      <div className="dr-f">
        {!isNew && <button className="btn danger" style={{ marginRight: "auto" }} onClick={remove}>Удалить</button>}
        <button className="btn" onClick={onClose}>Отмена</button>
        <button className="btn pri" onClick={submit}>Сохранить</button>
      </div>
    </Drawer>
  )
}

function UsedDevices() {
  const { data, setData, loading } = useFetch("/used/admin/all")
  const [edit, setEdit] = useState(null)
  if (loading || !data) return <Loading />
  const inS = data.filter(u => u.inStock).length

  const patch = (u, body) => { setData(l => l.map(x => (x.id === u.id ? { ...x, ...body } : x))); save(() => api.patch(`/used/${u.id}`, body)).catch(() => { }) }
  const onSaved = (row, removedId) => setData(l => removedId ? l.filter(x => x.id !== removedId) : l.some(x => x.id === row.id) ? l.map(x => (x.id === row.id ? row : x)) : [row, ...l])

  return (
    <>
      <div className="row"><span className="muted">{data.length} {plural(data.length, ["устройство", "устройства", "устройств"])} · в продаже {inS}</span><span style={{ flex: 1 }}></span><button className="btn pri" onClick={() => setEdit({})}>+ Добавить б/у устройство</button></div>
      <p className="hint" style={{ margin: 0 }}>Каждое б/у устройство — отдельная карточка: своё состояние, аккумулятор и цена. На сайте они в категории «Б/У техника».</p>
      <div className="tbl-w"><table>
        <thead><tr><th>Устройство</th><th>Состояние</th><th>АКБ</th><th>Комплект</th><th>Гарантия</th><th className="num">Цена</th><th>В продаже</th><th></th></tr></thead>
        <tbody>{data.length ? data.map(u => (
          <tr key={u.id}>
            <td><div className="nm"><span className="ava">{u.photos?.[0] ? <img src={img(u.photos[0])} alt="" /> : <span className="dot" style={{ background: u.hex, margin: 0, width: 16, height: 16, borderRadius: 8 }}></span>}</span><span><b>{u.name}</b><small>{[u.memory, u.color].filter(Boolean).join(" · ")}</small></span></div></td>
            <td><Pill kind={condKind(u.condition)}>{u.condition}</Pill></td>
            <td><Pill kind={batKind(u.battery)}>{u.battery}%</Pill></td>
            <td className="hint">{u.kit}</td><td className="hint">{u.warranty}</td>
            <td className="num"><input className="in pin" inputMode="numeric" defaultValue={u.price.toLocaleString("ru-RU")} key={u.id + u.price} onBlur={(e) => { const n = Number(e.target.value.replace(/\D/g, "")) || 0; if (n !== u.price) patch(u, { price: n }) }} aria-label="Цена" /></td>
            <td><Toggle checked={u.inStock} onChange={(v) => patch(u, { inStock: v })} label="В продаже" /></td>
            <td><button className="btn sm" onClick={() => setEdit(u)}>Изменить</button></td>
          </tr>
        )) : <tr><td colSpan={8} className="empty">Б/у устройств пока нет. Добавьте первое — например, принятое в трейд-ин.</td></tr>}</tbody>
      </table></div>
      {edit && <UsedForm item={edit} onClose={() => setEdit(null)} onSaved={onSaved} />}
    </>
  )
}

const varPrice = (v) => { const sims = (v.simTypes || []).map(s => Number(s.price)).filter(n => n > 0); return sims.length ? Math.min(...sims) : Number(v.price) || 0 }
const priceRange = (p) => {
  const ps = (p.variants || []).map(varPrice).filter(n => n > 0)
  if (!ps.length) return "—"
  const a = Math.min(...ps), b = Math.max(...ps)
  return a === b ? rub(a) : `${rub(a)} – ${rub(b)}`
}

// The «Б/У» of the site are ordinary products flagged «Б/У» (card → «Б/У»): they are listed here and edited with the same product form;
// a new one is added from here with the flag already on.
function SiteUsed() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [create, setCreate] = useState(false)
  const [edit, setEdit] = useState(false)
  const [id, setId] = useState(0)

  const getData = async () => {
    try { const r = await api.get("/product/all/1/100000"); setProducts((r.data?.data || []).filter(p => p.isBt)) }
    catch { /* the table just stays empty; the error is shown by the top bar */ }
    finally { setLoading(false) }
  }
  useEffect(() => { getData() }, [])
  const list = useMemo(() => { const n = q.trim().toLowerCase(); return n ? products.filter(p => String(p.title || "").toLowerCase().includes(n)) : products }, [products, q])
  if (loading) return <Loading />
  const inS = products.filter(p => (p.variants || []).some(v => v.isAvailable)).length

  return (
    <>
      <div className="row">
        <span className="muted">{products.length} {plural(products.length, ["товар", "товара", "товаров"])} · в наличии {inS}</span>
        <span style={{ flex: 1 }}></span>
        <input className="in" placeholder="Поиск по названию" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Поиск" style={{ maxWidth: 260 }} />
        <button className="btn pri" onClick={() => setCreate(true)}>+ Добавить б/у товар</button>
      </div>
      <p className="hint" style={{ margin: 0 }}>Это б/у товары, которые сейчас показываются на сайте (карточки с пометкой «Б/У»). Новый товар добавляется здесь же — пометка «Б/У» включена сразу.</p>
      <div className="tbl-w"><table>
        <thead><tr><th>Товар</th><th>Вариантов</th><th className="num">Цена</th><th>В наличии</th><th></th></tr></thead>
        <tbody>{list.length ? list.map(p => {
          const n = (p.variants || []).filter(v => v.isAvailable).length, all = (p.variants || []).length
          return (
            <tr key={p.id}>
              <td><b>{p.title}</b></td>
              <td className="hint">{all}</td>
              <td className="num">{priceRange(p)}</td>
              <td><Pill kind={n ? "ok" : "mute"}>{n ? `${n} из ${all}` : "Нет"}</Pill></td>
              <td><button className="btn sm" onClick={() => { setId(p.id); setEdit(true) }}>Изменить</button></td>
            </tr>
          )
        }) : <tr><td colSpan={5} className="empty">{q ? "Ничего не найдено." : "Б/у товаров пока нет. Добавьте первый."}</td></tr>}</tbody>
      </table></div>
      <AddProduct create={create} setCreate={setCreate} getData={getData} isBtDefault />
      <EditProduct edit={edit} setEdit={setEdit} productId={id} getData={getData} />
    </>
  )
}

export default function Used() {
  return (
    <>
      <SiteUsed />
      <details style={{ marginTop: 24 }}>
        <summary className="muted" style={{ cursor: "pointer" }}>Учёт отдельных б/у устройств (IMEI, закупка, маржа)</summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}><UsedDevices /></div>
      </details>
    </>
  )
}
