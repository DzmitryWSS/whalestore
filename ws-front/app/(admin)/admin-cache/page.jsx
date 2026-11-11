"use client"
import { useState } from "react"
import { Card, Empty, Loading, Pill, Row, api, fmtDT, save, useFetch } from "@/components/admin/kit"

const REASON = { manual: "вручную", auto: "после сохранения в админке", night: "ночью" }

export default function CachePage() {
  const { data: st, loading, reload } = useFetch("/cache")
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  if (loading || !st) return <Loading />

  const clear = async () => {
    setBusy(true); setRes(null)
    try {
      const r = await save(() => api.post("/cache/clear", {}), "Кэш очищен")
      setRes(r.data)
      reload()
    } catch { /* error is shown in the top bar */ }
    finally { setBusy(false) }
  }
  const last = st.last

  return (
    <>
      <Card title="Кэш сайта" right={last ? (last.ok ? <Pill kind="ok">Очищен {fmtDT(last.at)}</Pill> : <Pill kind="warn">Последняя очистка не удалась</Pill>) : <Pill kind="mute">Ещё не чистили</Pill>}>
        <p className="muted">Чтобы сайт открывался быстро, он запоминает готовые страницы — это и есть кэш. Иногда после правок в админке (цены, тексты, товары) посетители ещё несколько минут видят старое. Здесь можно сбросить память сайта, и он сразу покажет свежие данные.</p>
        <Row>
          <button className="btn pri" onClick={clear} disabled={busy}>{busy ? "Очищаем…" : "Очистить кэш сейчас"}</button>
          <span className="hint">Безопасно: ничего не удаляется, сайт просто заново соберёт страницы. Первые заходы после очистки могут быть чуть медленнее.</span>
        </Row>
        {res && (res.ok
          ? <p className="hint" style={{ margin: 0 }}>Готово. Свежие данные уже на сайте{res.cdn ? " (CDN тоже очищен)" : ""}.</p>
          : <p className="hint" style={{ margin: 0, color: "var(--danger, #c0392b)" }}>Не получилось: {res.error}</p>)}
      </Card>

      <Card title="Что очищается">
        <p className="muted">Очистка касается всего сразу. Автоматическая очистка сама выбирает только то, что вы изменили.</p>
        <div className="list">
          {st.scopes.map(s => (
            <div key={s.key} className="li">
              <div><b>{s.title}</b><div className="hint">{s.hint}</div></div>
            </div>
          ))}
          <div className="li"><div><b>Сеть доставки (CDN)</b><div className="hint">{st.cdn ? `Подключена (${st.cdn}) — очищается вместе с сайтом` : "Не подключена — очищается только сайт"}</div></div></div>
        </div>
      </Card>

      <Card title="Автоматическая очистка">
        <ul className="muted" style={{ margin: 0, paddingLeft: 18 }}>
          <li><b>После сохранения.</b> Вы поменяли цену, текст или товар — через {st.debounceSec} секунд после последней правки нужный кэш сбросится сам. Пауза нужна, чтобы не сбрасывать кэш на каждую букву.</li>
          <li><b>Каждую ночь.</b> В {String(st.nightHour).padStart(2, "0")}:00 по Москве кэш сбрасывается целиком, чтобы данные не «залипали».</li>
        </ul>
      </Card>

      <Card title="Когда очищали">
        {st.log.length ? (
          <div className="log">
            {st.log.map((n, i) => (
              <div key={i}><time>{fmtDT(n.at)}</time><span>{n.ok ? "✓" : "✗"} {REASON[n.reason] || n.reason}{n.reason === "manual" && n.by ? ` (${n.by})` : ""}{n.error ? ` — ${n.error}` : ""}</span></div>
            ))}
          </div>
        ) : <Empty>Очисток пока не было.</Empty>}
      </Card>
    </>
  )
}
