"use client"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { $axiosAdmin } from "@/http/axios"
import { useAdminUi } from "@/components/store/use-admin-ui"

export const api = $axiosAdmin

export const rub = (n) => `${Number(n || 0).toLocaleString("ru-RU")} ₽`
export const plural = (n, f) => { const m = n % 10, h = n % 100; return h >= 11 && h <= 14 ? f[2] : m === 1 ? f[0] : m >= 2 && m <= 4 ? f[1] : f[2] }
export const fmtDT = (d) => d ? new Date(d).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""
export const fmtD = (d) => d ? new Date(d).toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" }) : ""
export const digits = (p) => String(p || "").replace(/\D/g, "").replace(/^8(?=\d{10}$)/, "7")
export const errText = (e) => { const m = e?.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || "Не удалось выполнить" }

// GET with reload; data is null until loaded
export function useFetch(url, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const reload = useCallback(async () => {
    if (!url) return
    setLoading(true)
    try { const r = await api.get(url); setData(r.data); setError("") }
    catch (e) { setError(errText(e)) }
    finally { setLoading(false) }
  }, [url]) // eslint-disable-line
  useEffect(() => { reload() }, [reload, ...deps]) // eslint-disable-line
  return { data, setData, loading, error, reload }
}

// run a mutation with the top-bar "saving / saved" indicator
export async function save(fn, okMsg) {
  const ui = useAdminUi.getState()
  ui.setSaving()
  try { const r = await fn(); ui.setSaved(okMsg); return r }
  catch (e) { ui.setError(errText(e)); throw e }
}

// settings document stored in ws-b (SiteSetting). Edits are autosaved (debounced).
export function useSetting(key, fallback) {
  const [value, setValue] = useState(null)
  const [loading, setLoading] = useState(true)
  const timer = useRef(null)
  const latest = useRef(null)
  useEffect(() => {
    let on = true
    api.get(`/settings/${key}`).then(r => { if (on) { const v = (r.data === "" || r.data == null) ? fallback : r.data; latest.current = v; setValue(v) } }) // nothing saved yet = empty body
      .catch(() => { if (on) { latest.current = fallback; setValue(fallback) } })
      .finally(() => on && setLoading(false))
    return () => { on = false }
  }, [key]) // eslint-disable-line
  const flush = useCallback(() => {
    clearTimeout(timer.current)
    const v = latest.current
    if (v == null) return
    save(() => api.put(`/settings/${key}`, { value: v })).catch(() => { })
  }, [key])
  // update(draft => …) mutates a deep copy; change(path, v) sets a nested value
  const update = useCallback((fn, immediate) => {
    const next = JSON.parse(JSON.stringify(latest.current ?? fallback))
    const r = fn(next)
    const v = r === undefined ? next : r
    latest.current = v
    setValue(v)
    useAdminUi.getState().setSaving()
    clearTimeout(timer.current)
    if (immediate) flush(); else timer.current = setTimeout(flush, 700)
  }, [flush]) // eslint-disable-line
  useEffect(() => () => { if (timer.current) { clearTimeout(timer.current); flush() } }, [flush])
  return { value, loading, update }
}

export const getPath = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o)
export const setPath = (o, p, v) => { const ks = p.split("."), last = ks.pop(); const t = ks.reduce((a, k) => { if (a[k] == null) a[k] = {}; return a[k] }, o); t[last] = v }

// ----- small UI pieces (classes come from admin.css, ported from v2/admin.html) -----
export const Card = ({ title, children, style, right }) => (
  <section className="card" style={style}>
    {(title || right) && <div className="row" style={{ justifyContent: "space-between" }}>{title ? <h2>{title}</h2> : <span />}{right}</div>}
    {children}
  </section>
)
export const Row = ({ children, style, between }) => <div className="row" style={{ ...(between ? { justifyContent: "space-between" } : {}), ...style }}>{children}</div>
export const Hint = ({ children }) => <span className="hint">{children}</span>
export const Muted = ({ children, style }) => <p className="muted" style={style}>{children}</p>
export const Pill = ({ kind = "mute", children }) => <span className={`pill ${kind}`}>{children}</span>
export const Empty = ({ children }) => <p className="empty">{children}</p>
export const Loading = () => <p className="muted">Загружаем…</p>

export const Tabs = ({ value, onChange, items, label }) => (
  <div className="tabs" role="group" aria-label={label}>
    {items.map(([v, t]) => <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v}>{t}</button>)}
  </div>
)

export const Toggle = ({ checked, onChange, label }) => (
  <label className="tgl" title={label}><input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} /><i></i></label>
)

export const Field = ({ label, children, style }) => <label className="fld" style={style}>{label}{children}</label>

export const Input = ({ value, onChange, num, ...p }) => (
  <input className={`in${p.className ? " " + p.className : ""}`} {...p} value={value ?? ""} inputMode={num ? "numeric" : p.inputMode}
    onChange={(e) => onChange(num ? (e.target.value === "" ? 0 : Number(String(e.target.value).replace(/\D/g, "")) || 0) : e.target.value)} />
)
export const TextArea = ({ value, onChange, rows = 3, ...p }) => <textarea className="in" rows={rows} {...p} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
export const Select = ({ value, onChange, options, ...p }) => (
  <select className="sel" {...p} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
    {options.map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>)}
  </select>
)

export const Drawer = ({ title, onClose, children }) => {
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k) }, [onClose])
  return (
    <div className="drawer" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dr" role="dialog" aria-label={title}>
        <div className="dr-h"><h2>{title}</h2><button className="btn sm" onClick={onClose}>Закрыть</button></div>
        <div className="dr-b">{children}</div>
      </div>
    </div>
  )
}

export const Log = ({ items, empty }) => items?.length
  ? <div className="log">{items.map((n, i) => <div key={n.id || i}><time>{fmtDT(n.createdAt)}</time><span><b>{n.user}:</b> {n.text}</span></div>)}</div>
  : <p className="muted">{empty}</p>

export const TelA = ({ phone }) => digits(phone).length >= 11 ? <a className="btn sm" href={`tel:+${digits(phone)}`}>Позвонить</a> : null
export const WaA = ({ phone }) => digits(phone).length >= 11 ? <a className="btn sm" href={`https://wa.me/${digits(phone)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a> : null

// list editor helpers
export const move = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return; const [x] = arr.splice(i, 1); arr.splice(j, 0, x) }

// list of DB entities with inline editing: optimistic updates, debounced PATCH per row
export function useEntityList(url, fresh = {}) {
  const { data, setData, loading, reload } = useFetch(url)
  const timers = useRef({})
  const patch = (id, body, immediate) => {
    setData(list => list.map(x => (x.id === id ? { ...x, ...body } : x)))
    useAdminUi.getState().setSaving()
    clearTimeout(timers.current[id])
    const run = () => save(() => api.patch(`${url}/${id}`, body)).catch(() => reload())
    if (immediate) run(); else timers.current[id] = setTimeout(run, 600)
  }
  const add = (body = fresh) => save(() => api.post(url, body), "Добавлено").then(r => setData(l => [r.data, ...(l || [])])).catch(() => { })
  const remove = (id) => save(() => api.delete(`${url}/${id}`), "Удалено").then(() => setData(l => l.filter(x => x.id !== id))).catch(() => { })
  return { list: data, loading, patch, add, remove, reload }
}

export const dateVal = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "")
