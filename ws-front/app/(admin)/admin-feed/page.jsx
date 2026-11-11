"use client"
import { useMemo, useState } from "react"
import { SERVER_URL } from "@/http/axios"
import { Card, Empty, Field, Loading, Pill, Row, Select, Toggle, api, rub, save, useFetch, useSetting } from "@/components/admin/kit"

const DEFAULTS = { on: false, onlyAvailable: true, categoryIds: [], currency: "RUR", delimiter: ";" }

const FORMATS = [
  { k: "csv", t: "CSV", d: "Таблица для Excel и Google Таблиц: одна строка — одна позиция (память, цвет, тип SIM)." },
  { k: "xml", t: "XML", d: "Обычный XML: разделы, товары, фото и характеристики." },
  { k: "yml", t: "YML", d: "Формат Яндекс Маркета (Яндекс Бизнес, Директ, другие площадки)." },
]

export default function Feed() {
  const { value: cfgRaw, loading, update } = useSetting("productfeed", DEFAULTS)
  const cfg = cfgRaw ? { ...DEFAULTS, ...cfgRaw } : null
  const [busy, setBusy] = useState("")
  const [copied, setCopied] = useState("")
  const [find, setFind] = useState("")
  const [shown, setShown] = useState(50)

  // то, что админ выбрал на странице — и в превью, и в скачиваемом файле
  const q = cfg ? new URLSearchParams({ categories: cfg.categoryIds.join(","), available: cfg.onlyAvailable ? "1" : "0", currency: cfg.currency, delimiter: cfg.delimiter }).toString() : ""
  const { data: pv, error } = useFetch(cfg ? `/exports/feed/preview?${q}` : null)
  // every position of the feed (an older API answers with `sample` only)
  const items = useMemo(() => pv?.items || pv?.sample || [], [pv])
  // every word of the query must be somewhere in the position («18 pro max esim» finds «… 18 Pro Max 256 гб Black eSIM»)
  const list = useMemo(() => { const w = find.trim().toLowerCase().split(/\s+/).filter(Boolean); return w.length ? items.filter(r => { const t = `${r.name} ${r.category} ${r.sim || ""}`.toLowerCase(); return w.every(x => t.includes(x)) }) : items }, [items, find])
  if (loading || !cfg) return <Loading />

  const picked = new Set(cfg.categoryIds)
  const toggleCat = (id) => update(e => {
    const s = new Set(e.categoryIds || [])
    s.has(id) ? s.delete(id) : s.add(id)
    e.categoryIds = [...s]
  }, true)

  const download = async (fmt) => {
    setBusy(fmt)
    try {
      const r = await save(() => api.get(`/exports/feed/download/${fmt}?${q}`, { responseType: "blob" }), "Файл готов")
      const url = URL.createObjectURL(r.data)
      const a = document.createElement("a")
      a.href = url
      a.download = `whalestore-feed-${new Date().toISOString().slice(0, 10)}.${fmt}`
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch { /* error is shown in the top bar */ }
    finally { setBusy("") }
  }

  const link = (fmt) => `${String(SERVER_URL || "").replace(/\/+$/, "")}/exports/feed.${fmt}`
  const copy = async (fmt) => {
    try { await navigator.clipboard.writeText(link(fmt)); setCopied(fmt); setTimeout(() => setCopied(""), 1500) } catch { /* the field is selectable by hand */ }
  }

  return (
    <>
      <Card title="Фид товаров" right={pv ? <Pill kind={pv.total ? "ok" : "warn"}>{pv.total} предложений</Pill> : null}>
        <p className="muted">Выгрузка каталога в файл для площадок и таблиц. Одно предложение — одна позиция (память, цвет, тип SIM), со своей ценой, наличием, фото и ссылкой на сайт. Скрытые разделы и позиции без цены в фид не попадают.</p>
        {pv && (
          <div className="kpis">
            <div className="kpi"><b>{pv.total}</b><span>всего предложений</span></div>
            <div className="kpi"><b>{pv.available}</b><span>в наличии</span></div>
            <div className={`kpi${pv.noPhoto ? " warn" : ""}`}><b>{pv.noPhoto}</b><span>без фото</span></div>
            <div className={`kpi${pv.noDescription ? " warn" : ""}`}><b>{pv.noDescription}</b><span>без описания</span></div>
          </div>
        )}
        {error && <span className="hint">Не удалось посчитать фид: {error}</span>}
      </Card>

      <div className="grid2">
        <Card title="Что выгружать">
          <Row between><span>Только то, что есть в наличии</span><Toggle checked={cfg.onlyAvailable} onChange={(v) => update(e => { e.onlyAvailable = v }, true)} label="Только в наличии" /></Row>
          <div>
            <p className="muted" style={{ margin: "0 0 8px" }}>Разделы {cfg.categoryIds.length ? `(выбрано: ${cfg.categoryIds.length})` : "(все)"}</p>
            <Row style={{ flexWrap: "wrap", gap: 6 }}>
              <button type="button" className="chip-b" aria-pressed={cfg.categoryIds.length === 0} onClick={() => update(e => { e.categoryIds = [] }, true)}>Все разделы</button>
              {(pv?.categories || []).map(c => (
                <button type="button" key={c.id} className="chip-b" aria-pressed={picked.has(c.id)} onClick={() => toggleCat(c.id)}>{c.name} · {c.count}</button>
              ))}
            </Row>
          </div>
          <div className="grid2">
            <Field label="Рубль в YML и XML"><Select value={cfg.currency} onChange={(v) => update(e => { e.currency = v }, true)} options={[["RUR", "RUR (по умолчанию для Маркета)"], ["RUB", "RUB"]]} /></Field>
            <Field label="Разделитель в CSV"><Select value={cfg.delimiter} onChange={(v) => update(e => { e.delimiter = v }, true)} options={[[";", "; — Excel"], [",", ", — Google Таблицы"]]} /></Field>
          </div>
        </Card>

        <Card title="Скачать файл">
          <p className="muted">Файл собирается заново, с актуальными ценами и наличием, по выбранным слева настройкам.</p>
          {FORMATS.map(f => (
            <Row key={f.k} between>
              <span><b>{f.t}</b><br /><span className="hint">{f.d}</span></span>
              <button className="btn pri" disabled={!!busy || !pv?.total} onClick={() => download(f.k)}>{busy === f.k ? "Готовим…" : `Скачать ${f.t}`}</button>
            </Row>
          ))}
        </Card>
      </div>

      <Card title="Ссылки для площадок" right={<Toggle checked={cfg.on} onChange={(v) => update(e => { e.on = v }, true)} label="Публичные ссылки включены" />}>
        <p className="muted">Площадка сама перечитывает фид по ссылке. Ссылки работают, пока включён переключатель, и берут сохранённые здесь настройки (выбор сохраняется автоматически). Кэш ссылок — до минуты.</p>
        {FORMATS.map(f => (
          <Field key={f.k} label={f.t}>
            <Row>
              <input className="in mono" style={{ flex: 1 }} readOnly value={link(f.k)} onFocus={(e) => e.target.select()} />
              <button className="btn sm" onClick={() => copy(f.k)}>{copied === f.k ? "Скопировано" : "Копировать"}</button>
            </Row>
          </Field>
        ))}
        {!cfg.on && <span className="hint">Сейчас ссылки отвечают «Фид отключён». Включите переключатель выше.</span>}
      </Card>

      <Card title="Позиции фида" right={pv ? <Pill kind="acc">{find.trim() ? `${list.length} из ${items.length}` : items.length}</Pill> : null}>
        <p className="muted">Каждая позиция — отдельная строка: модель, память, цвет и тип SIM со своей ценой. Столько же строк в файле.</p>
        <input className="in" placeholder="Поиск: модель, цвет, SIM" value={find} onChange={(e) => { setFind(e.target.value); setShown(50) }} aria-label="Поиск по позициям" style={{ maxWidth: 360 }} />
        {!pv ? <Loading /> : list.length === 0 ? <Empty>{find.trim() ? "Ничего не найдено." : "По этим настройкам в фид ничего не попадает."}</Empty> : (
          <>
            <div className="tbl-w"><table>
              <thead><tr><th>Позиция</th><th>Раздел</th><th>SIM</th><th className="num">Цена</th><th>Наличие</th><th className="num">Фото</th></tr></thead>
              <tbody>{list.slice(0, shown).map(r => (
                <tr key={r.id}>
                  <td>{r.name}</td><td>{r.category}</td><td>{r.sim || <span className="hint">—</span>}</td><td className="num">{rub(r.price)}</td>
                  <td>{r.available ? <Pill kind="ok">есть</Pill> : <Pill kind="mute">нет</Pill>}</td>
                  <td className="num">{r.photos || <Pill kind="warn">нет</Pill>}</td>
                </tr>
              ))}</tbody>
            </table></div>
            {list.length > shown && <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => setShown(n => n + 100)}>Показать ещё ({list.length - shown})</button>}
          </>
        )}
      </Card>
    </>
  )
}
