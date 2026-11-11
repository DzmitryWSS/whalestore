"use client"
import { Fragment, useEffect, useMemo, useState } from "react"
import { Pencil, Trash } from "lucide-react"
import { $axiosAdmin } from "@/http/axios"
import { AddProduct } from "./add"
import { EditProduct } from "./edit-product"
import { RemoveCategory } from "./remove"

const rub = (n) => `${Number(n || 0).toLocaleString("ru-RU")} ₽`
const plural = (n, f) => { const m = n % 10, h = n % 100; return h >= 11 && h <= 14 ? f[2] : m === 1 ? f[0] : m >= 2 && m <= 4 ? f[1] : f[2] }
const varPrice = (v) => { const sims = (v.simTypes || []).map(s => Number(s.price)).filter(n => n > 0); return sims.length ? Math.min(...sims) : Number(v.price) || 0 }
const priceRange = (p) => {
  const ps = (p.variants || []).map(varPrice).filter(n => n > 0)
  if (!ps.length) return "—"
  const a = Math.min(...ps), b = Math.max(...ps)
  return a === b ? rub(a) : `${rub(a)} – ${rub(b)}`
}
const inStock = (p) => (p.variants || []).filter(v => v.isAvailable).length
const brandOf = (p) => p.brand?.name || String(p.title || "").split(" ")[0]

// "Товары" as in v2/admin.html: search, filters, expandable variants. The data and the add / edit / delete logic are unchanged.
const Products = () => {
  const [create, setCreate] = useState(false)
  const [edit, setEdit] = useState(false)
  const [remove, setRemove] = useState(false)
  const [id, setId] = useState(0)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [cat, setCat] = useState("")
  const [st, setSt] = useState("")
  const [open, setOpen] = useState({})

  const getData = async () => {
    try {
      const [{ data }, { data: cats }] = await Promise.all([$axiosAdmin.get(`/product/all/1/100000`), $axiosAdmin.get(`/category`)])
      setProducts(data?.data || [])
      setCategories(cats || [])
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { getData() }, [])

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return products.filter(p => {
      if (cat && String(p.categoryId) !== cat) return false
      if (needle) {
        const hay = [p.title, brandOf(p), ...(p.variants || []).map(v => `${v.color?.name || ""} ${v.memory?.name || ""}`)].join(" ").toLowerCase()
        if (!hay.includes(needle)) return false
      }
      const n = inStock(p), all = (p.variants || []).length
      if (st === "in" && !n) return false
      if (st === "out" && n === all) return false
      return true
    })
  }, [products, q, cat, st])

  const catName = (p) => p.category?.name || categories.find(c => c.id === p.categoryId)?.name || ""

  return (
    <>
      <div className="row">
        <label className="search" htmlFor="gq">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input className="in" id="gq" placeholder="Поиск: модель, цвет, память" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        </label>
        <select className="sel" aria-label="Категория" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Все категории</option>
          {categories.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>
        <select className="sel" aria-label="Наличие" value={st} onChange={(e) => setSt(e.target.value)}>
          <option value="">Любое наличие</option>
          <option value="in">Есть в наличии</option>
          <option value="out">Есть отсутствующие варианты</option>
        </select>
        <span className="sp" style={{ flex: 1 }}></span>
        <button className="btn pri" onClick={() => setCreate(true)}>+ Добавить товар</button>
      </div>
      <p className="hint" style={{ margin: 0 }}>Нажмите на стрелку, чтобы увидеть все варианты. Цены и наличие меняются в карточке товара («Изменить»).</p>

      {create && <AddProduct create={create} setCreate={setCreate} getData={getData} />}
      {edit && <EditProduct edit={edit} setEdit={setEdit} getData={getData} productId={id} />}
      {remove && <RemoveCategory remove={remove} setRemove={setRemove} getData={getData} id={id} />}

      <div className="tbl-w">
        <table>
          <thead>
            <tr><th>Товар</th><th>Категория</th><th className="num">Цена</th><th>Наличие</th><th></th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={5} className="empty">Загружаем…</td></tr>
              : list.length ? list.map(p => {
                const o = !!open[p.id], n = inStock(p), all = (p.variants || []).length
                return (
                  <Fragment key={p.id}>
                    <tr className={`mrow${o ? " open" : ""}`}>
                      <td>
                        <div className="nm">
                          <button className="chev" aria-expanded={o} aria-label="Варианты" onClick={() => setOpen({ ...open, [p.id]: !o })}>›</button>
                          <b>{p.title}</b><span className="hint">{all} {plural(all, ["вариант", "варианта", "вариантов"])}</span>{p.isNew && <span className="pill acc">Новинка</span>}{p.isHit && <span className="pill ok">Хит</span>}{p.isBt && <span className="pill warn">Б/У</span>}
                        </div>
                      </td>
                      <td>{catName(p)}</td>
                      <td className="num">{priceRange(p)}</td>
                      <td>{n === all && all ? <span className="pill ok">Все {n}</span> : n ? <span className="pill warn">{n} из {all}</span> : <span className="pill bad">Нет</span>}</td>
                      <td>
                        <span style={{ display: "inline-flex", gap: 6, justifyContent: "flex-end", width: "100%" }}>
                          <button className="btn sm" onClick={() => { setEdit(true); setId(p.id) }}><Pencil size={14} /> Изменить</button>
                          <button className="btn sm ghost danger" aria-label="Удалить" onClick={() => { setRemove(true); setId(p.id) }}><Trash size={14} /></button>
                        </span>
                      </td>
                    </tr>
                    {o && (p.variants || []).map(v => (
                      <tr className="vrow" key={v.id}>
                        <td><span className="dot" style={{ background: v.color?.hex || "#dde2ea" }}></span>{[v.memory?.name?.trim(), v.color?.name?.trim(), v.diagonal, v.size].filter(Boolean).join(" · ") || "Без вариантов"}</td>
                        <td className="hint">{(v.simTypes || []).map(s => s.simType?.name).filter(Boolean).join(", ")}</td>
                        <td className="num">{rub(varPrice(v))}</td>
                        <td>{v.isAvailable ? <span className="pill ok">В наличии</span> : <span className="pill acc">Под заказ</span>}</td>
                        <td className="hint">{v.discount ? `Скидка ${v.discount}%${v.oldPrice ? ` · старая цена ${rub(v.oldPrice)}` : ""}` : ""}</td>
                      </tr>
                    ))}
                  </Fragment>
                )
              }) : <tr><td colSpan={5} className="empty">Ничего не найдено. Измените поиск или фильтры.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default Products
