"use client"
import { useEffect, useState } from "react"
import { Card, Loading, Pill, Row, Toggle, api, move, rub, useFetch, useSetting } from "@/components/admin/kit"

// sortable list: drag by ⋮⋮ or use the arrows
function SortList({ items, onMove, label, extra }) {
  const [drag, setDrag] = useState(null)
  return (
    <ol className="sortl">
      {items.map((it, i) => (
        <li key={it.key ?? i} className={`sorti${it.off ? " off" : ""}`} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag != null && drag !== i) onMove(drag, i); setDrag(null) }}>
          <span className="grip" aria-hidden="true">⋮⋮</span><span className="pos">{i + 1}</span>
          <span className="t">{label(it)}</span>{extra?.(it, i)}
          <button className="mv" aria-label="Выше" disabled={i === 0} onClick={() => onMove(i, i - 1)}>▲</button>
          <button className="mv" aria-label="Ниже" disabled={i === items.length - 1} onClick={() => onMove(i, i + 1)}>▼</button>
        </li>
      ))}
    </ol>
  )
}

function ProductPicker({ onPick, exclude }) {
  const [q, setQ] = useState("")
  const [res, setRes] = useState([])
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return }
    const t = setTimeout(() => api.get(`/product/search/${encodeURIComponent(q.trim())}`).then(r => setRes((r.data || []).filter(p => !exclude.includes(p.id)).slice(0, 8))).catch(() => setRes([])), 300)
    return () => clearTimeout(t)
  }, [q]) // eslint-disable-line
  return (
    <div style={{ position: "relative" }}>
      <input className="in" placeholder="Найти товар, чтобы добавить…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%" }} />
      {res.length > 0 && <div className="card" style={{ position: "absolute", zIndex: 5, left: 0, right: 0, top: "100%", marginTop: 4, padding: 6, gap: 2 }}>
        {res.map(p => <button key={p.id} type="button" className="li-b" onClick={() => { onPick({ id: p.id, title: p.title, slug: p.slug }); setQ(""); setRes([]) }}><b>{p.title}</b></button>)}
      </div>}
    </div>
  )
}

export default function Show() {
  const { value: H, loading, update } = useSetting("home", { blocks: [], news: [], hits: [], order: {}, carousel: { items: [] } })
  const { data: cats } = useFetch("/category")
  const [oc, setOc] = useState("smartfony")
  const [catProducts, setCatProducts] = useState([])
  useEffect(() => { api.get(`/product/category/slug/${oc}/1/300`).then(r => setCatProducts((r.data?.data || []).map(p => ({ id: p.id, title: p.title })))).catch(() => setCatProducts([])) }, [oc])
  if (loading || !H) return <Loading />

  const ordered = (() => { const ids = H.order?.[oc] || []; const byId = Object.fromEntries(catProducts.map(p => [p.id, p])); const first = ids.map(id => byId[id]).filter(Boolean); return [...first, ...catProducts.filter(p => !ids.includes(p.id))] })()

  return (
    <>
      <p className="hint" style={{ margin: 0 }}>Перетаскивайте строки за ⋮⋮ или двигайте стрелками. Порядок сохраняется сразу.</p>
      <div className="show-g">
        <Card title="Блоки главной страницы">
          <p className="muted">Порядок блоков сверху вниз. Выключенный блок не показывается на сайте.</p>
          <SortList items={H.blocks.map(b => ({ ...b, off: !b.on, key: b.k }))} label={(it) => it.n} onMove={(f, t) => update(h => { move(h.blocks, f, t - f) }, true)}
            extra={(it, i) => <Toggle checked={!it.off} onChange={(v) => update(h => { h.blocks[i].on = v }, true)} label={`Показывать блок ${it.n}`} />} />
        </Card>
        <div className="phone" aria-label="Схема главной"><div className="hero">Первый экран</div>{H.blocks.filter(b => b.on).map(b => <div key={b.k}>{b.n}</div>)}</div>
      </div>


      <Card title="Карусель на первом экране главной" right={<Pill kind="acc">{(H.carousel?.items || []).length}</Pill>}>
        <p className="muted">Справа на первом экране главной товары сменяют друг друга: фото, цена, рассрочка Халва; клик ведёт в карточку товара (в цвете с фото). Цены берутся из каталога; товар, которого нет в наличии, не показывается.</p>
        <Row>
          <label className="row" style={{ gap: 8, minHeight: 44 }}>
            <Toggle checked={H.carousel?.enabled !== false} onChange={(v) => update(h => { (h.carousel = h.carousel || { items: [] }).enabled = v }, true)} label="Показывать карусель" />
            <span>Показывать карусель (выключено — один товар «Баннер на главной»)</span>
          </label>
          <label className="row" style={{ gap: 8, alignSelf: "flex-end", minHeight: 44 }}>
            <Toggle checked={H.carousel?.auto !== false} onChange={(v) => update(h => { (h.carousel = h.carousel || { items: [] }).auto = v }, true)} label="Автопрокрутка" />
            <span>Медленная автопрокрутка (останавливается при наведении)</span>
          </label>
        </Row>
        {(H.carousel?.items || []).length
          ? <SortList items={H.carousel.items.map(p => ({ ...p, key: p.id }))} label={(p) => p.title} onMove={(f, to) => update(h => { move(h.carousel.items, f, to - f) }, true)}
            extra={(p, i) => <button className="btn sm ghost danger" onClick={() => update(h => { h.carousel.items.splice(i, 1) }, true)}>Убрать</button>} />
          : <p className="empty">Список пуст — на сайте показываются iPhone 18 Pro Max, iPhone 18 Pro и Duo, если такие товары есть в каталоге. Добавьте товары ниже, чтобы выбрать свои.</p>}
        <ProductPicker exclude={(H.carousel?.items || []).map(p => p.id)} onPick={(p) => update(h => { (h.carousel = h.carousel || { items: [] }).items.push(p) }, true)} />
      </Card>

      <div className="grid2">
        {[["news", "Новинки", "Товары в блоке «Новинки» на главной — в этом порядке. У них на карточке метка «Новинка»."], ["hits", "Хиты продаж", "Товары в блоке «Хиты продаж». Лучше 4 или 8 — так ряды на сайте заполняются целиком."]].map(([k, t, d]) => (
          <Card key={k} title={t} right={<Pill kind="acc">{H[k].length}</Pill>}>
            <p className="muted">{d}</p>
            {H[k].length ? <SortList items={H[k].map(p => ({ ...p, key: p.id }))} label={(p) => p.title} onMove={(f, to) => update(h => { move(h[k], f, to - f) }, true)}
              extra={(p, i) => <button className="btn sm ghost danger" onClick={() => update(h => { h[k].splice(i, 1) }, true)}>Убрать</button>} />
              : <p className="empty">{k === "news" ? "Новинок" : "Хитов"} нет — добавьте товар ниже. Пока список пуст, сайт берёт товары с отметками «Новинка» / «Хит» из карточек.</p>}
            <ProductPicker exclude={H[k].map(p => p.id)} onPick={(p) => update(h => { h[k].push(p) }, true)} />
          </Card>
        ))}
      </div>

      <Card title="Порядок товаров в каталоге" right={<select className="sel" value={oc} onChange={(e) => setOc(e.target.value)} aria-label="Категория">{(cats || []).filter(c => c.slug).map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>}>
        <p className="muted">Так товары идут в каталоге при сортировке «Популярные»: первые — сверху.</p>
        {ordered.length ? <SortList items={ordered.map(p => ({ ...p, key: p.id }))} label={(p) => p.title} onMove={(f, to) => update(h => { const ids = ordered.map(p => p.id); move(ids, f, to - f); (h.order = h.order || {})[oc] = ids }, true)} /> : <p className="empty">В этой категории пока нет товаров.</p>}
      </Card>
    </>
  )
}
