"use client"
import { useEffect, useState } from "react"
import { Card, Loading, Pill, Row, api, rub, save, useSetting } from "@/components/admin/kit"

const FLAG = (a, b) => String.fromCodePoint(0x1F1E6 + a.charCodeAt(0) - 65, 0x1F1E6 + b.charCodeAt(0) - 65)
const SAMPLE = [
  `17 Pro Max 256 Orange eSIM ${FLAG("J", "P")} 95300`, `17 Pro Max 512 Silver eSIM ${FLAG("J", "P")} 120500`, `17 Pro Max 1TB Blue eSIM ${FLAG("J", "P")} 132800`, "",
  `Air 256 Sky Blue eSIM ${FLAG("J", "P")} 75000`, `Air 512 Gold eSIM ${FLAG("J", "P")} 79000`, `Air 1TB Blue eSIM ${FLAG("J", "P")} 86500 🌠 ЧЗ`, "",
  `17 Pro Max 256 Orange Nano + eSIM ${FLAG("H", "K")} 104100`, `17 Pro Max 512 Silver Nano + eSIM ${FLAG("H", "K")} 159300 🌠 ЧЗ`,
].join("\n")

const ST = {
  chg: ["Новая цена", "warn"], new: ["Нет на сайте", "acc", "не создаётся сам — отметьте, если нужно"], same: ["Без изменений", "mute"],
  unk: ["Не распознано", "bad"], dup: ["Дубль", "mute"], chz: ["ЧЗ — пропущено", "mute"], higher: ["Дороже", "mute"],
  conf: ["Разные цены", "bad", "одна позиция, разные цены — выберите одну"],
}
const RULES_HELP = [
  "Цена — последнее число в строке, без округления. Наценка категории добавляется к общей.",
  "Страна — только по флагу. Нет флага — «страна не указана».",
  "Разные страны, типы SIM, цвета и память — разные позиции, у каждой своя цена.",
  "Одинаковые строки с одной ценой — дубль. Одна позиция с разными ценами — бот не выбирает сам, отметьте нужную.",
  "Несколько прайсов: позиции собираются со всех поставщиков — если позиция есть только у одного, берём её. Если у нескольких — самую низкую цену, наценка считается от неё, остальные помечаются «Дороже».",
  "Позиции, которых нет на сайте, сами не создаются, и похожий вариант не подставляется.",
  "Память вида 8/256 — оперативная и встроенная, обе должны совпасть. Код модели (SM-F776B) сохраняется и показывается в разборе.",
  "Строки с пометкой ЧЗ (Честный знак) в прайс не попадают.",
  "Категория строки определяется по найденной модели — правила берутся из её вкладки.",
]
const lines = (t) => String(t || "").split("\n").filter(l => /\d{4,}/.test(l)).length

export default function Tg() {
  const { value: c, loading, update } = useSetting("tg", { markup: 0, missing: "keep", log: [] })
  const [srv, setSrv] = useState(null) // { rules, defaults, counts }
  const [tab, setTab] = useState("general")
  const [srcs, setSrcs] = useState([{ name: "Прайс 1", text: "" }])
  const [si, setSi] = useState(0)
  const [res, setRes] = useState(null) // { rows, multi, missing }
  const [sel, setSel] = useState({})
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    api.get("/pricelist/rules").then(r => setSrv(r.data)).catch(() => { })
  }, [])
  if (loading || !c || !srv) return <Loading />

  const rules = c.rules?.length ? c.rules : srv.rules
  const rule = tab === "general" ? null : rules.find(r => r.id === tab)
  // edit one category: the first edit copies the server defaults into the saved setting
  const edit = (id, fn, now) => update(x => { if (!x.rules?.length) x.rules = JSON.parse(JSON.stringify(srv.rules)); const r = x.rules.find(y => y.id === id); if (r) fn(r) }, now)
  const addRule = () => {
    const id = "r" + Date.now().toString(36)
    update(x => {
      if (!x.rules?.length) x.rules = JSON.parse(JSON.stringify(srv.rules))
      const at = x.rules.findIndex(r => r.fallback)
      x.rules.splice(at < 0 ? x.rules.length : at, 0, { id, name: "Новая категория", match: "", sim: "text", models: "", aliases: "", markup: 0 })
    }, true)
    setTab(id)
  }
  const delRule = (id) => { update(x => { x.rules = (x.rules?.length ? x.rules : JSON.parse(JSON.stringify(srv.rules))).filter(r => r.id !== id) }, true); setTab("general") }

  const setSrc = (patch) => setSrcs(s => s.map((x, i) => i === si ? { ...x, ...patch } : x))
  const addSrc = () => { setSrcs(s => [...s, { name: `Прайс ${s.length + 1}`, text: "" }]); setSi(srcs.length) }
  const delSrc = () => { setSrcs(s => s.filter((_, i) => i !== si)); setSi(0) }

  const parse = () => save(() => api.post("/pricelist/parse", { sources: srcs.filter(x => x.text.trim()), markup: Number(c.markup) || 0, missing: c.missing, ...(c.rules?.length ? { rules: c.rules } : {}) }), "Прайс разобран").then(r => {
    setRes(r.data); setSel(Object.fromEntries(r.data.rows.map((x, i) => [i, !!x.selected])))
  }).catch(() => { })
  const cnt = { chg: 0, new: 0, same: 0, unk: 0, dup: 0, chz: 0, conf: 0, higher: 0, only: 0 }
  res?.rows.forEach(r => { cnt[r.status]++; if (r.only && ["chg", "new", "same"].includes(r.status)) cnt.only++ })
  const chosen = res ? res.rows.filter((r, i) => sel[i] && r.variantId && (r.status === "chg" || r.status === "conf")) : []

  const apply = async () => {
    if (res.missing?.length > 10 && !confirm(`Будет снято с наличия ${res.missing.length} вариантов, которых нет в прайсе. Продолжить?`)) return
    setBusy(true)
    try {
      await save(() => api.post("/pricelist/apply", { items: chosen.map(r => ({ variantId: r.variantId, simId: r.simId, price: r.price })), markOut: res.missing }), "Цены обновлены")
      setRes(null)
      window.location.reload()
    } catch { /* top bar shows the error */ } finally { setBusy(false) }
  }

  const cur = srcs[si] || srcs[0]
  const cn = srv.counts?.[rule?.id]
  return (
    <>
      <div className="grid2">
        <Card title="Правила разбора">
          <div className="row" style={{ gap: 6, flexWrap: "wrap" }} role="tablist">
            <button className={"btn" + (tab === "general" ? " pri" : " ghost")} role="tab" onClick={() => setTab("general")}>Общие</button>
            {rules.map(r => <button key={r.id} className={"btn" + (tab === r.id ? " pri" : " ghost")} role="tab" onClick={() => setTab(r.id)}>{r.name} <span style={{ opacity: .65 }}>{srv.counts?.[r.id]?.n ?? 0}</span></button>)}
            <button className="btn ghost" title="Добавить категорию" onClick={addRule}>+ Категория</button>
          </div>

          {!rule && <>
            <span className="hint">Работают для всех категорий.</span>
            <div className="grid2">
              <label className="fld">Добавлять к цене из прайса, ₽
                <span className="row" style={{ flexWrap: "nowrap", gap: 8 }}>
                  <input className="in" inputMode="numeric" style={{ flex: 1, minWidth: 0 }} value={c.markup || 0} onChange={(e) => update(x => { x.markup = Number(e.target.value.replace(/\D/g, "")) || 0 })} />
                  <button className="btn" type="button" title="Пересчитать разбор с этой наценкой" disabled={!srcs.some(x => x.text.trim())} onClick={parse}>Обновить цены</button>
                </span></label>
              <label className="fld">Позиции, которых нет в прайсе
                <select className="sel" value={c.missing || "keep"} onChange={(e) => update(x => { x.missing = e.target.value }, true)}><option value="keep">Оставить как есть</option><option value="out">Пометить «нет в наличии»</option></select></label>
            </div>
            <ul className="hint" style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>{RULES_HELP.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </>}

          {rule && <>
            <div className="grid2">
              <label className="fld">Название<input className="in" value={rule.name} onChange={(e) => edit(rule.id, r => { r.name = e.target.value })} /></label>
              <label className="fld">Доп. наценка для категории, ₽<input className="in" inputMode="numeric" value={rule.markup || 0} onChange={(e) => edit(rule.id, r => { r.markup = Number(e.target.value.replace(/\D/g, "")) || 0 })} /></label>
            </div>
            {rule.fallback
              ? <span className="hint">Сюда попадают товары, которые не подошли ни к одной категории.</span>
              : <><label className="fld">Какие товары сюда относятся<input className="in" value={rule.match || ""} placeholder="iphone, айфон" onChange={(e) => edit(rule.id, r => { r.match = e.target.value })} /></label>
                <span className="hint">Слова из названия товара через запятую. Сейчас товаров: {cn?.n || 0}{cn?.names?.length ? ` — ${cn.names.join(", ")}${cn.n > cn.names.length ? "…" : ""}` : ""}</span></>}
            <label className="fld">Сокращения моделей<textarea className="in mono" rows={3} placeholder="17 air = iPhone Air" value={rule.models || ""} onChange={(e) => edit(rule.id, r => { r.models = e.target.value })} /></label>
            <span className="hint">Если поставщик пишет модель не так, как на сайте. Формат: ваши слова = модель на сайте.</span>
            <label className="fld">Цвета<textarea className="in mono" rows={5} placeholder="burg, бордовый = Burgundy" value={rule.aliases || ""} onChange={(e) => edit(rule.id, r => { r.aliases = e.target.value })} /></label>
            <span className="hint">Ваши слова через запятую = цвет на сайте. Совпадающие названия бот находит сам — здесь только исключения.</span>
            {rule.id === "rayban" && <span className="hint">Очки — по полной комплектации: форма (WayFarer / HeadLiner) + поколение (Gen2) + размер (S50, S51, S53) + обозначение F, если есть + цвет оправы + посадка M или L + линзы. Matte Black ≠ Shiny Black, Transitions Gray ≠ Clear, G15 Green ≠ Transitions Emerald. Нет точной комплектации на сайте — строка уходит на проверку.</span>}
            {rule.id === "airpods" && <span className="hint">Модель — по полному названию: AirPods 4 ≠ AirPods 4 ANC, AirPods 5 ≠ AirPods 5 Wireless, AirPods Max 2024 ≠ 2026. Если в строке есть «от 3 шт», основная цена — за 1–2 шт., а оптовая сохраняется отдельно. Для AirPods Max опт берётся, только если он указан в строке. Цвет Max — точное совпадение.</span>}
            {rule.watch ? <span className="hint">Часы разбираются по полной комплектации: серия и поколение (SE, S11, S12, Ultra 3/4), размер корпуса, год (SE 2025 ≠ SE 2026), цвет корпуса + тип и цвет ремешка, размер ремешка (S/M, M/L, S, M, L, Size 0). Сокращения понимаются: Alp Lp / AL Loop = Alpine Loop, SB = Sport Band, TML = Titanium Milanese Loop. Нет точной комплектации на сайте — строка уходит на проверку.</span>
              : rule.tokens ? <span className="hint">Модель ищется по полной комплектации: линейка, диагональ и процессор (Air 13 M5, Pro 14 M5 Pro, Mac Mini M4) — в любом порядке. Если в строке есть лишнее, например Max или Pro, которого нет у товара, строка уйдёт на проверку. Память 16/512 и 16/1024 = 16/1 ТБ, артикул (MDHE4) сохраняется.</span> : null}
            <label className="row" style={{ gap: 8, alignItems: "center" }}><input type="checkbox" className="chk" checked={!!rule.strict} onChange={(e) => edit(rule.id, r => { r.strict = e.target.checked })} /> Цвет — только точное совпадение</label>
            <span className="hint">Blue и Navy, Blue и Ice Blue — разные цвета. Если в строке цвет, которого нет у товара, строка уйдёт на проверку, а не подставится похожий.</span>
            <label className="fld">Тип SIM
              <select className="sel" value={rule.sim} onChange={(e) => edit(rule.id, r => { r.sim = e.target.value }, true)}>
                <option value="apple">По стране (правила Apple)</option><option value="text">Только если написано в строке</option><option value="conn">Wi-Fi или Wi-Fi + LTE (планшеты)</option><option value="none">Не учитывать</option></select></label>
            {rule.sim === "apple" && <>
              <div className="grid2">
                <label className="fld">eSIM-страны: модели 16 и раньше<input className="in" value={rule.esim16 || ""} onChange={(e) => edit(rule.id, r => { r.esim16 = e.target.value })} /></label>
                <label className="fld">eSIM-страны: модели 17 и новее<input className="in" value={rule.esim17 || ""} onChange={(e) => edit(rule.id, r => { r.esim17 = e.target.value })} /></label>
              </div>
              <span className="hint">Коды стран или флаги. Остальные страны и явное «Nano + eSIM» = SIM + eSIM. Air всегда eSIM.</span></>}
            {cn?.off > 0 && <div className="row" style={{ alignItems: "center", gap: 10 }}>
              <button className="btn" onClick={() => save(() => api.post("/pricelist/restock", { ruleId: rule.id }), "Варианты возвращены в наличие").then(() => window.location.reload()).catch(() => { })}>Вернуть в наличие все варианты категории</button>
              <span className="hint">Сейчас не в наличии: {cn.off}</span></div>}
            {!rule.fallback && rule.id !== "iphone" && <Row><button className="btn ghost" onClick={() => { if (confirm(`Удалить категорию «${rule.name}»?`)) delRule(rule.id) }}>Удалить категорию</button></Row>}
          </>}
        </Card>

        <Card title="Проверить прайс">
          <span className="hint">Вставьте сообщение из Telegram — покажем, что изменится, до того как цены попадут на сайт. Несколько поставщиков? Добавьте каждый прайс отдельно — по каждой позиции возьмём самую низкую цену, а наценку посчитаем от неё.</span>
          <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
            {srcs.map((x, i) => <button key={i} className={"btn" + (i === si ? " pri" : " ghost")} onClick={() => setSi(i)}>{x.name} <span style={{ opacity: .65 }}>{lines(x.text)}</span></button>)}
            <button className="btn ghost" onClick={addSrc}>+ Ещё прайс</button>
          </div>
          {srcs.length > 1 && <div className="row" style={{ flexWrap: "nowrap", gap: 8 }}>
            <label className="fld" style={{ flex: 1 }}>Название прайса (поставщик)<input className="in" value={cur.name} onChange={(e) => setSrc({ name: e.target.value })} /></label>
            <button className="btn ghost" style={{ alignSelf: "flex-end" }} onClick={delSrc}>Убрать этот прайс</button></div>}
          <textarea className="in mono" rows={12} value={cur.text} onChange={(e) => setSrc({ text: e.target.value })} placeholder="Вставьте прайс поставщика" />
          <Row><button className="btn pri" disabled={!srcs.some(x => x.text.trim())} onClick={parse}>{srcs.length > 1 ? "Разобрать и сравнить прайсы" : "Разобрать прайс"}</button><button className="btn ghost" onClick={() => setSrc({ text: SAMPLE })}>Вставить пример</button></Row>
        </Card>
      </div>

      {res && (
        <Card title="Что изменится" right={<Row>
          <Pill kind="warn">Цена изменится: {cnt.chg}</Pill><Pill kind="acc">Новые варианты: {cnt.new}</Pill><Pill kind="mute">Без изменений: {cnt.same}</Pill><Pill kind="bad">Не распознано: {cnt.unk}</Pill>
          {cnt.dup > 0 && <Pill kind="mute">Дубли: {cnt.dup}</Pill>}
          {res.multi && cnt.only > 0 && <Pill kind="acc">Есть только у одного поставщика: {cnt.only}</Pill>}
          {res.missing?.length > 0 && <Pill kind="bad">Снимется с наличия: {res.missing.length}</Pill>}
          {cnt.higher > 0 && <Pill kind="mute">Дороже, чем у другого поставщика: {cnt.higher}</Pill>}
          {cnt.conf > 0 && <Pill kind="bad">Разные цены: {cnt.conf}</Pill>}
          {cnt.chz > 0 && <Pill kind="mute">ЧЗ, не в прайсе: {cnt.chz}</Pill>}
        </Row>}>
          <div className="tbl-w"><table>
            <thead><tr><th style={{ width: 36 }}></th><th>Строка прайса</th><th>Товар на сайте</th><th>Вариант</th><th className="num">Цена</th><th>Статус</th></tr></thead>
            <tbody>{res.rows.map((r, i) => {
              const can = r.variantId && (r.status === "chg" || r.status === "conf")
              const st = ST[r.status]
              return (
                <tr key={i}>
                  <td>{can && <input type="checkbox" className="chk" checked={!!sel[i]} onChange={(e) => setSel({ ...sel, [i]: e.target.checked })} aria-label="Применить" />}</td>
                  <td className="hint" style={{ fontFamily: "var(--f-mono)" }}>{r.line}
                    {res.multi && r.src && <div style={{ fontFamily: "inherit", marginTop: 2 }}><Pill kind={r.wins ? "ok" : r.only ? "acc" : "mute"}>{r.src}{r.wins ? " · самая низкая" : r.only ? " · только здесь" : ""}</Pill></div>}</td>
                  <td>{r.productTitle ? <>{r.productTitle}{r.rule && <div className="hint">правила: {r.rule}</div>}</> : <span className="muted">Не найден</span>}</td>
                  <td>{[r.ram && r.mem ? `${r.ram}/${r.mem}` : r.mem, r.color].filter(Boolean).join(" · ") || "—"}
                    {r.code && <> <span className="pill mute">{r.code}</span></>}{r.sim && <> <span className="pill mute">{r.sim}</span></>}
                    {r.productId && r.status !== "unk" && r.rule === "iPhone" && <> <span className="pill mute">{r.cc || "страна не указана"}</span></>}</td>
                  <td className="num diff">{r.variantId && (r.status === "chg" || r.status === "conf") && r.current !== r.price
                    ? <><s>{rub(r.current)}</s> → <b className={r.price > r.current ? "up" : "down"}>{rub(r.price)}</b></> : rub(r.price)}
                    {r.mk > 0 && r.raw > 0 && <div className="hint">прайс {rub(r.raw)} + {rub(r.mk)}</div>}
                    {r.opt > 0 && <div className="hint">от 3 шт: {rub(r.opt)} за штуку</div>}</td>
                  <td><Pill kind={st[1]}>{st[0]}</Pill>
                    {st[2] && <div className="hint">{st[2]}</div>}
                    {r.status === "unk" && (r.why ? <div className="hint">{r.why}</div> : !r.productId && <div className="hint">нет такой модели на сайте</div>)}
                    {r.status === "higher" && r.best && <div className="hint">дешевле в «{r.best.src}»: {rub(r.best.raw || r.best.price)}{r.best.mk ? ` (с наценкой ${rub(r.best.price)})` : ""}</div>}</td>
                </tr>
              )
            })}</tbody>
          </table></div>
          {cnt.unk > 0 && <p className="hint">Нераспознанные строки: добавьте товар в каталог или допишите синоним цвета в «Правилах разбора».</p>}
          {cnt.new > 0 && <p className="hint">«Нет на сайте» — такого сочетания памяти и цвета в каталоге нет. Создайте вариант в разделе «Товары», затем разберите прайс ещё раз.</p>}
          {res.missing?.length > 0 && <p className="hint">Будет снято с наличия вариантов, которых нет в прайсе: {res.missing.length}.</p>}
          <Row><button className="btn pri" disabled={busy || (!chosen.length && !res.missing?.length)} onClick={apply}>Применить выбранное ({chosen.length})</button><button className="btn" onClick={() => setRes(null)}>Отмена</button></Row>
        </Card>
      )}

      <Card title="История обновлений">
        {c.log?.length ? <div className="log">{c.log.map((l, i) => <div key={i}><time>{l.t}</time><span>{l.s}</span></div>)}</div> : <p className="muted">Пока пусто. После первого применения прайса здесь будет видно, что и когда изменилось.</p>}
      </Card>
    </>
  )
}
