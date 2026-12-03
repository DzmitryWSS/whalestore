"use client"
import { useMemo, useState } from "react"
import { Card, Drawer, Loading, Pill, Toggle, api, plural, rub, save, useFetch, useSetting } from "@/components/admin/kit"
import { NEXT_PUBLIC_URL } from "@/http/axios"
import { ASUB, ATYPE, PHONES } from "@/lib/accessories-data"
import { usePhones } from "@/lib/use-acc-config"

const SUBS = Object.keys(ASUB)
const blank = { slug: "", title: "", sub: "case", brand: "Apple", kind: "", price: 0, fits: [], colorName: "", colorHex: "#e6e9ee", isHit: false, description: "", photos: [], isActive: true, sort: 0 }
const img = (p) => (p.startsWith("http") ? p : `${NEXT_PUBLIC_URL}/${p}`)
const slugOk = (s) => /^acc-[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
const translit = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")

function AccForm({ item, kinds, addKind, removeKind, onClose, onSaved }) {
  const [newKind, setNewKind] = useState("")
  const PHONES = usePhones() // eslint-disable-line no-shadow
  const [a, setA] = useState({ ...blank, ...item })
  const isNew = !item?.id
  const set = (k, v) => setA(x => ({ ...x, [k]: v }))
  const toggleFit = (k) => set("fits", a.fits.includes(k) ? a.fits.filter(x => x !== k) : [...a.fits, k])

  const upload = async (files) => {
    for (const f of files) {
      const fd = new FormData(); fd.append("file", f)
      try { const r = await api.post("/upload/image", fd, { headers: { "Content-Type": "multipart/form-data" } }); setA(x => ({ ...x, photos: [...x.photos, r.data.path] })) }
      catch { /* shown by the top bar on next save */ }
    }
  }
  const valid = a.title.trim().length >= 2 && a.price > 0 && (!isNew || slugOk(a.slug))
  const submit = () => {
    if (!valid) return
    const body = { title: a.title.trim(), sub: a.sub, brand: a.brand.trim() || "Apple", kind: a.kind || "", price: a.price, fits: a.fits, colorName: a.colorName, colorHex: a.colorHex, isHit: a.isHit, description: a.description, photos: a.photos, isActive: a.isActive, sort: a.sort }
    save(() => isNew ? api.post("/static-accessory", { ...body, slug: a.slug.trim() }) : api.patch(`/static-accessory/${a.id}`, body)).then(r => { onSaved(r.data); onClose() }).catch(() => { })
  }
  const remove = () => window.confirm("Удалить аксессуар? Из корзин покупателей он пропадёт при следующей проверке цен.") && save(() => api.delete(`/static-accessory/${a.id}`), "Удалено").then(() => { onSaved(null, a.id); onClose() })

  return (
    <Drawer title={isNew ? "Новый аксессуар" : a.title} onClose={onClose}>
      <Card title="Аксессуар">
        <div className="grid2">
          <label className="fld">Название<input className="in" value={a.title} onChange={(e) => { const v = e.target.value; setA(x => ({ ...x, title: v, slug: isNew && (!x.slug || x.slug === `acc-${translit(x.title)}`) ? `acc-${translit(v)}`.replace(/^acc-$/, "") : x.slug })) }} placeholder="Чехол Clear Case с MagSafe для iPhone 17" /></label>
          <label className="fld">Тип
            <select className="sel" value={a.sub} onChange={(e) => setA(x => ({ ...x, sub: e.target.value, kind: "" }))}>{SUBS.map(k => <option key={k} value={k}>{ATYPE[k]}</option>)}</select>
          </label>
          <label className="fld">Вид
            <select className="sel" value={a.kind || ""} onChange={(e) => set("kind", e.target.value)}>
              <option value="">Без вида</option>
              {kinds.filter(k => k.sub === a.sub).map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
            {kinds.some(k => k.sub === a.sub) && (
              <span className="row" style={{ gap: 6, marginTop: 6 }}>
                {kinds.filter(k => k.sub === a.sub).map(k => (
                  <span key={k.id} className="pill mute" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {k.name}
                    <button type="button" aria-label={`Удалить вид ${k.name}`} style={{ border: 0, background: "none", color: "inherit", cursor: "pointer", padding: 0, fontSize: 16, lineHeight: 1 }}
                      onClick={() => { if (window.confirm(`Удалить вид «${k.name}»? У всех аксессуаров с этим видом он сбросится.`)) { removeKind(k.id); if (a.kind === k.id) set("kind", "") } }}>×</button>
                  </span>
                ))}
              </span>
            )}
            <span className="row" style={{ gap: 6, flexWrap: "nowrap", marginTop: 6 }}>
              <input className="in" style={{ flex: 1 }} value={newKind} onChange={(e) => setNewKind(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const id = newKind.trim() && addKind(a.sub, newKind); if (id) { set("kind", id); setNewKind("") } } }} placeholder={`Новый вид для «${ASUB[a.sub]}», например Clear Case`} />
              <button type="button" className="btn sm" disabled={!newKind.trim()} onClick={() => { const id = addKind(a.sub, newKind); if (id) { set("kind", id); setNewKind("") } }}>+ Вид</button>
            </span>
          </label>
          <label className="fld">Бренд<input className="in" value={a.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Apple" /></label>
          <label className="fld">Цена за наличные, ₽<input className="in" inputMode="numeric" value={a.price || ""} onChange={(e) => set("price", Number(e.target.value.replace(/\D/g, "")) || 0)} placeholder="1 990" /></label>
          <label className="fld">Цвет<span className="row" style={{ gap: 6, flexWrap: "nowrap" }}><input type="color" value={/^#[0-9a-f]{6}$/i.test(a.colorHex) ? a.colorHex : "#e6e9ee"} onChange={(e) => set("colorHex", e.target.value)} aria-label="Цвет образца" style={{ width: 36, height: 36, border: 0, background: "none", padding: 0 }} /><input className="in" style={{ flex: 1 }} value={a.colorName} onChange={(e) => set("colorName", e.target.value)} placeholder="Прозрачный" /></span></label>
          <label className="fld">Адрес (slug){!isNew && <span className="hint"> — не меняется: он лежит в корзинах и заказах</span>}
            <input className="in mono" value={a.slug} disabled={!isNew} onChange={(e) => set("slug", e.target.value.toLowerCase())} placeholder="acc-case-iphone-17" />
            {isNew && a.slug && !slugOk(a.slug) && <span className="hint" style={{ color: "var(--danger, #c0392b)" }}>Латиница, цифры и дефисы, начинается с acc-</span>}
          </label>
          <label className="fld">Порядок<input className="in" inputMode="numeric" value={a.sort || ""} onChange={(e) => set("sort", Number(e.target.value.replace(/\D/g, "")) || 0)} placeholder="0" /></label>
          <label className="fld">Показывать на сайте<span className="row" style={{ minHeight: 36 }}><Toggle checked={a.isActive} onChange={(v) => set("isActive", v)} label="Показывать на сайте" /></span></label>
          <label className="fld">Плашка «Хит»<span className="row" style={{ minHeight: 36 }}><Toggle checked={a.isHit} onChange={(v) => set("isHit", v)} label="Плашка Хит" /></span></label>
        </div>
        <label className="fld">Описание<textarea className="in" value={a.description} onChange={(e) => set("description", e.target.value)} placeholder="Необязательно" /></label>
      </Card>
      <Card title="Для каких телефонов">
        <span className="hint">Аксессуар предлагают на странице этих телефонов, в корзине («С этим телефоном берут») и в фильтре «Подобрать к телефону».</span>
        <div className="tabs" role="group" aria-label="Телефоны" style={{ flexWrap: "wrap" }}>
          {PHONES.map(([k, n]) => <button key={k} type="button" aria-pressed={a.fits.includes(k)} onClick={() => toggleFit(k)}>{n}</button>)}
        </div>
        <div className="row"><button type="button" className="btn sm" onClick={() => set("fits", PHONES.map(p => p[0]))}>Все</button><button type="button" className="btn sm" onClick={() => set("fits", [])}>Ни один</button></div>
      </Card>
      <Card title="Фото">
        <div className="photos">
          {a.photos.map((src, i) => <span className="ph" key={src}><img src={img(src)} alt="" /><button type="button" className="x" aria-label="Удалить фото" onClick={() => setA(x => ({ ...x, photos: x.photos.filter((_, j) => j !== i) }))}>×</button></span>)}
          <label className="ph">+ Фото<input type="file" accept="image/*" multiple onChange={(e) => upload([...e.target.files])} /></label>
        </div>
        <span className="hint">Без фото сайт показывает иллюстрацию по типу аксессуара.</span>
      </Card>
      <div className="dr-f">
        {!isNew && <button className="btn danger" style={{ marginRight: "auto" }} onClick={remove}>Удалить</button>}
        <button className="btn" onClick={onClose}>Отмена</button>
        <button className="btn pri" disabled={!valid} onClick={submit}>Сохранить</button>
      </div>
    </Drawer>
  )
}

const kid = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

// «Виды»: kinds inside a type (Чехлы → Clear Case, Silicone Case…); the list is the owner's, empty at the start
function KindsEditor({ value, loading, update }) {
  const [sub, setSub] = useState("case")
  const [name, setName] = useState("")
  if (loading || !value) return null
  const kinds = value.kinds || []
  const add = () => { const n = name.trim(); if (!n) return; update(d => { d.kinds = [...(d.kinds || []), { id: kid(), sub, name: n }] }, true); setName("") }
  return (
    <Card title="Виды">
      <span className="hint">Вид — уточнение внутри типа: у «Чехлов» это Clear Case, Silicone Case и т. д. На сайте виды показываются плитками над товарами и в фильтре. В карточке аксессуара вид выбирается в поле «Вид».</span>
      <div className="tabs" role="group" aria-label="Тип">
        {SUBS.map(k => <button key={k} type="button" aria-pressed={sub === k} onClick={() => setSub(k)}>{ASUB[k]}</button>)}
      </div>
      <div className="row" style={{ flexWrap: "wrap" }}>
        {kinds.filter(k => k.sub === sub).map(k => (
          <span key={k.id} className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
            <input className="in" defaultValue={k.name} aria-label="Название вида" onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== k.name) update(d => { d.kinds.find(x => x.id === k.id).name = v }, true) }} />
            <button type="button" className="btn sm danger" aria-label="Удалить вид" onClick={() => window.confirm(`Удалить вид «${k.name}»? У аксессуаров с этим видом он сбросится.`) && update(d => { d.kinds = d.kinds.filter(x => x.id !== k.id) }, true)}>×</button>
          </span>
        ))}
        {!kinds.some(k => k.sub === sub) && <span className="muted">Для «{ASUB[sub]}» видов пока нет.</span>}
      </div>
      <div className="row">
        <input className="in" style={{ maxWidth: 280 }} placeholder={`Новый вид для «${ASUB[sub]}»`} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button type="button" className="btn pri" disabled={!name.trim()} onClick={add}>+ Добавить вид</button>
      </div>
    </Card>
  )
}

// «Телефоны»: the list of the «Для какого телефона?» pick and of the accessory form. One per line: ключ | название
function PhonesEditor() {
  const { value, loading, update } = useSetting("accphones", { phones: PHONES })
  const [text, setText] = useState(null)
  if (loading || !value) return null
  const list = Array.isArray(value.phones) && value.phones.length ? value.phones : PHONES
  const shown = text ?? list.map(p => `${p[0]} | ${p[1]}`).join("\n")
  const commit = () => {
    const rows = shown.split("\n").map(l => l.split("|").map(s => s.trim())).filter(r => r[0] && r[1]).map(r => [r[0].toLowerCase().replace(/[^a-z0-9-]+/g, "-"), r[1]])
    if (rows.length) update(d => { d.phones = rows }, true)
    setText(null)
  }
  return (
    <Card title="Телефоны для подбора">
      <span className="hint">Список для фильтра «Для какого телефона?» и формы аксессуара. Одна строка — один телефон: ключ | название, например iphone-16-pro | iPhone 16 Pro. Ключ — латиница, цифры и дефисы; не меняйте ключи, которые уже выбраны у аксессуаров.</span>
      <textarea className="in mono" rows={Math.min(16, list.length + 2)} value={shown} onChange={(e) => setText(e.target.value)} onBlur={commit} aria-label="Список телефонов" />
    </Card>
  )
}

export default function Accessories() {
  const kindsSetting = useSetting("acckinds", { kinds: [] }) // one live copy for the editor and the form
  usePhones() // the owner's list replaces the built-in one for the table below
  const { data, setData, loading } = useFetch("/static-accessory/admin/all")
  const [edit, setEdit] = useState(null)
  const [q, setQ] = useState("")
  const [sub, setSub] = useState("")
  const rows = useMemo(() => (data || []).filter(a => (!sub || a.sub === sub) && (!q.trim() || `${a.title} ${a.slug}`.toLowerCase().includes(q.trim().toLowerCase()))), [data, q, sub])
  if (loading || !data) return <Loading />
  const on = data.filter(a => a.isActive).length

  const patch = (a, body) => { setData(l => l.map(x => (x.id === a.id ? { ...x, ...body } : x))); save(() => api.patch(`/static-accessory/${a.id}`, body)).catch(() => { }) }
  const onSaved = (row, removedId) => setData(l => removedId ? l.filter(x => x.id !== removedId) : l.some(x => x.id === row.id) ? l.map(x => (x.id === row.id ? row : x)) : [...l, row])

  return (
    <>
      <div className="row">
        <span className="muted">{data.length} {plural(data.length, ["аксессуар", "аксессуара", "аксессуаров"])} · на сайте {on}</span>
        <span style={{ flex: 1 }}></span>
        <button className="btn pri" onClick={() => setEdit({})}>+ Добавить аксессуар</button>
      </div>
      <p className="hint" style={{ margin: 0 }}>Готовые аксессуары: чехлы, стёкла, зарядки, кабели. Это не товары каталога — они показываются в «Аксессуарах», на странице телефона и в корзине вместе с реальными товарами.</p>
      <div className="row">
        <input className="in" style={{ maxWidth: 280 }} placeholder="Поиск по названию" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Поиск" />
        <div className="tabs" role="group" aria-label="Тип">
          <button type="button" aria-pressed={!sub} onClick={() => setSub("")}>Все</button>
          {SUBS.filter(k => data.some(a => a.sub === k)).map(k => <button key={k} type="button" aria-pressed={sub === k} onClick={() => setSub(k)}>{ASUB[k]}</button>)}
        </div>
      </div>
      <div className="tbl-w"><table>
        <thead><tr><th>Аксессуар</th><th>Тип</th><th>Для телефонов</th><th className="num">Цена</th><th>На сайте</th><th></th></tr></thead>
        <tbody>{rows.length ? rows.map(a => (
          <tr key={a.id}>
            <td><div className="nm"><span className="ava">{a.photos?.[0] ? <img src={img(a.photos[0])} alt="" /> : <span className="dot" style={{ background: a.colorHex, margin: 0, width: 16, height: 16, borderRadius: 8 }}></span>}</span><span><b>{a.title}</b><small>{a.slug}{a.isHit ? " · Хит" : ""}</small></span></div></td>
            <td><Pill kind="mute">{ATYPE[a.sub] || a.sub}</Pill></td>
            <td className="hint">{a.fits.length === PHONES.length ? "Все" : a.fits.length ? a.fits.map(k => PHONES.find(p => p[0] === k)?.[1] || k).join(", ") : "—"}</td>
            <td className="num"><input className="in pin" inputMode="numeric" defaultValue={a.price.toLocaleString("ru-RU")} key={a.id + a.price} onBlur={(e) => { const n = Number(e.target.value.replace(/\D/g, "")) || 0; if (n > 0 && n !== a.price) patch(a, { price: n }) }} aria-label={`Цена: ${a.title}`} /></td>
            <td><Toggle checked={a.isActive} onChange={(v) => patch(a, { isActive: v })} label="Показывать на сайте" /></td>
            <td><button className="btn sm" onClick={() => setEdit(a)}>Изменить</button></td>
          </tr>
        )) : <tr><td colSpan={6} className="empty">{data.length ? "Ничего не найдено." : "Аксессуаров пока нет. Добавьте первый или запустите сид: npm run seed:acc."}</td></tr>}</tbody>
      </table></div>
      <KindsEditor {...kindsSetting} />
      <PhonesEditor />
      {edit && <AccForm item={edit} kinds={kindsSetting.value?.kinds || []} removeKind={(id) => kindsSetting.update(d => { d.kinds = (d.kinds || []).filter(x => x.id !== id) }, true)} addKind={(sub, name) => { const n = name.trim(); if (!n) return null; const id = kid(); kindsSetting.update(d => { d.kinds = [...(d.kinds || []), { id, sub, name: n }] }, true); return id }} onClose={() => setEdit(null)} onSaved={onSaved} />}
    </>
  )
}
