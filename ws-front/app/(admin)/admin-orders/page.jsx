"use client"
import { useEffect, useState } from "react"
import { Card, Drawer, Field, Loading, Log, Pill, Row, Select, TelA, WaA, api, fmtDT, plural, rub, save, useFetch } from "@/components/admin/kit"
import { OST, PAY } from "@/components/admin/consts"
import { printDoc, DOC_TITLES } from "@/components/admin/order-docs"

const stName = (o) => (o.canceled ? "Отменён" : o.stepName)
const stKind = (o) => (o.canceled ? "bad" : o.step >= 4 ? "ok" : o.step === 0 ? "warn" : "acc")
// online payment (T-Bank), table Payment
const payKind = (s) => (s === "CONFIRMED" ? "ok" : ["NEW", "FORM_SHOWED", "AUTHORIZED"].includes(s) ? "warn" : "bad")
const PAY_METHOD = { card: "Картой", qr: "СБП", dolyami: "Долями" }

export default function Orders() {
  const [st, setSt] = useState("") // "" | step name | "paid" (оплачены онлайн)
  const { data, loading, reload } = useFetch(`/crm/orders${st === "paid" ? "?pay=paid" : st ? `?status=${encodeURIComponent(st)}` : ""}`)
  const { data: all } = useFetch("/crm/orders")
  const [open, setOpen] = useState(null)
  const [o, setO] = useState(null)
  const [pay, setPay] = useState(PAY)
  const [legal, setLegal] = useState({})
  const [so, setSo] = useState({})
  const [note, setNote] = useState("")

  useEffect(() => {
    api.get("/settings/public/price").then(r => r.data?.pay && setPay(r.data.pay.map(x => x.n))).catch(() => { })
    api.get("/settings/public/legal").then(r => setLegal(r.data || {})).catch(() => { })
    api.get("/settings/public/so").then(r => setSo(r.data || {})).catch(() => { })
  }, [])
  useEffect(() => { if (!open) { setO(null); return } api.get(`/crm/orders/${open}`).then(r => setO(r.data)) }, [open])

  const counts = {}
  all?.forEach(x => { const k = stName(x); counts[k] = (counts[k] || 0) + 1 })
  const paidCount = all?.filter(x => x.payments?.some(p => p.status === "CONFIRMED")).length || 0

  // line edits are kept locally and saved on "Сохранить состав"
  const [lines, setLines] = useState([])
  useEffect(() => { if (o) setLines(o.lines.map(l => ({ ...l }))) }, [o?.id, o?.total])
  const resend = () => save(() => api.post(`/crm/orders/${open}/resend`), "Отправлено в Telegram").then(r => { setO(r.data); reload() }).catch(() => { })
  const patch = (body, msg) => save(() => api.patch(`/crm/orders/${open}`, body), msg).then(r => { setO(r.data); reload() }).catch(() => { })
  const setLine = (i, k, v) => setLines(ls => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)))
  const total = lines.reduce((a, l) => a + (+l.price || 0) * (+l.qty || 1), 0)
  const changed = o && JSON.stringify(lines.map(l => [l.name, l.qty, l.price, l.imei || ""])) !== JSON.stringify(o.lines.map(l => [l.name, l.qty, l.price, l.imei || ""]))

  return (
    <>
      <div className="tabs" role="group" aria-label="Статус">
        <button onClick={() => setSt("")} aria-pressed={st === ""}>Все {all?.length ?? 0}</button>
        {OST.map(s => <button key={s} onClick={() => setSt(s)} aria-pressed={st === s}>{s} {counts[s] || 0}</button>)}
        <button onClick={() => setSt("paid")} aria-pressed={st === "paid"}>Оплачены онлайн {paidCount}</button>
      </div>

      {loading && !data ? <Loading /> : (
        <div className="tbl-w"><table className="mcard">
          <thead><tr><th>Заказ</th><th>Клиент</th><th>Состав</th><th>Получение</th><th className="num">Сумма</th><th>Статус</th></tr></thead>
          <tbody>
            {data?.length ? data.map(x => (
              <tr key={x.id} className="click" onClick={() => setOpen(x.id)}>
                <td><b>{x.n}</b><br /><span className="hint">{fmtDT(x.createdAt)}</span></td>
                <td>{x.name || "—"}<br /><span className="hint">{x.phone}</span></td>
                <td style={{ maxWidth: 320 }}>{x.items}</td>
                <td data-l="Получение">{x.dlv}<br /><span className="hint">{x.pay}</span>{x.payments?.[0] && <><br /><Pill kind={payKind(x.payments[0].status)}>{x.payments[0].label}</Pill></>}</td>
                <td className="num" data-l="Сумма"><b>{rub(x.total)}</b></td>
                <td><Pill kind={stKind(x)}>{stName(x)}</Pill></td>
              </tr>
            )) : <tr><td colSpan={6} className="empty">Заказов нет.</td></tr>}
          </tbody>
        </table></div>
      )}

      {open && (
        <Drawer title={o ? `Заказ ${o.n}` : "Заказ"} onClose={() => setOpen(null)}>
          {!o ? <Loading /> : (
            <>
              <Card>
                <Row between>
                  <div><b style={{ fontSize: 17 }}>{o.name}</b><div className="hint">{o.phone} · {fmtDT(o.createdAt)}</div></div>
                  <Row><TelA phone={o.phone} /><WaA phone={o.phone} /></Row>
                </Row>
                {o.tgStatus === "FAILED" && <Row between><p className="hint" style={{ color: "var(--bad)", margin: 0 }}>В Telegram не отправилось — заказ сохранён здесь. Сервер сам повторит отправку в течение 48 часов.</p><button className="btn" onClick={resend}>Отправить ещё раз</button></Row>}
                <div className="grid2">
                  <Field label="Статус"><Select value={stName(o)} options={OST} onChange={(v) => v === "Отменён" ? patch({ canceled: true }) : patch({ canceled: false, step: OST.indexOf(v) })} /></Field>
                  <Field label="Оплата"><Select value={o.pay} options={[...new Set([...pay, o.pay])]} onChange={(v) => patch({ pay: v })} /></Field>
                  <Field label="Получение"><input className="in" key={o.id + "d" + o.dlv} defaultValue={o.dlv} onBlur={(e) => e.target.value !== o.dlv && patch({ dlv: e.target.value })} placeholder="Самовывоз" /></Field>
                  <Field label="Телефон"><input className="in" key={o.id + "p" + o.phone} defaultValue={o.phone} onBlur={(e) => e.target.value !== o.phone && patch({ phone: e.target.value })} placeholder="+7…" /></Field>
                </div>
              </Card>

              {o.payments?.length > 0 && (
                <Card title="Онлайн-оплата (Т-Банк)">
                  {o.payments.map(p => (
                    <div key={p.id} style={{ display: "grid", gap: 6, paddingBottom: 10 }}>
                      <Row between>
                        <span><Pill kind={payKind(p.status)}>{p.label}</Pill> <span className="hint">{PAY_METHOD[p.method] || p.method} · {fmtDT(p.createdAt)}</span></span>
                        <b>{p.paid != null ? rub(p.paid) : rub(p.amount)}</b>
                      </Row>
                      {p.paid != null && p.paid !== p.amount && <span className="hint" style={{ color: "#B3261E" }}>Ожидалось {rub(p.amount)}, банк сообщил {rub(p.paid)}</span>}
                      {p.paymentId && <span className="hint">PaymentId: {p.paymentId}</span>}
                      {p.error && <span className="hint" style={{ color: "#B3261E" }}>{p.error}</span>}
                      {p.events.length > 0 && <span className="hint">{p.events.map(e => `${fmtDT(e.at)} — ${e.label}`).join(" · ")}</span>}
                    </div>
                  ))}
                </Card>
              )}

              <Card title="Товары" right={<button className="btn sm" onClick={() => setLines(ls => [...ls, { name: "", qty: 1, price: 0, imei: "" }])}>+ Позиция</button>}>
                <div className="tbl-w"><table className="ol">
                  <thead><tr><th>Товар</th><th className="num">Кол-во</th><th className="num">Цена, ₽</th><th>IMEI / серийный</th><th></th></tr></thead>
                  <tbody>
                    {lines.map((l, i) => (
                      <tr key={i}>
                        <td><input className="in" style={{ minWidth: 160 }} value={l.name} onChange={(e) => setLine(i, "name", e.target.value)} placeholder="Название" /></td>
                        <td className="num"><input className="in" style={{ width: 60 }} inputMode="numeric" value={l.qty} onChange={(e) => setLine(i, "qty", Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1))} /></td>
                        <td className="num"><input className="in pin" style={{ width: 100 }} inputMode="numeric" value={l.price} onChange={(e) => setLine(i, "price", Number(e.target.value.replace(/\D/g, "")) || 0)} /></td>
                        <td><input className="in" style={{ width: 150 }} value={l.imei || ""} onChange={(e) => setLine(i, "imei", e.target.value)} placeholder="35…" /></td>
                        <td><button className="btn sm ghost danger" aria-label="Удалить позицию" onClick={() => setLines(ls => ls.filter((_, j) => j !== i))}>×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table></div>
                <Row style={{ justifyContent: "flex-end", gap: 16 }}>
                  <span className="muted">Итого</span><b style={{ fontSize: 20 }}>{rub(total)}</b>
                  {changed && <button className="btn pri" disabled={!lines.length || lines.some(l => !l.name.trim())} onClick={() => patch({ lines: lines.map(l => ({ name: l.name.trim(), qty: +l.qty || 1, price: +l.price || 0, imei: l.imei || "" })) }, "Состав сохранён")}>Сохранить состав</button>}
                </Row>
              </Card>

              <Card title="Документы">
                <p className="muted">Заполняются из заказа и реквизитов в разделе «Документы». IMEI берётся из таблицы товаров (сохраните состав перед печатью).</p>
                <Row>{Object.entries(DOC_TITLES).map(([k, t]) => <button key={k} className="btn" onClick={() => printDoc(k, { ...o, lines }, legal, so)}>{t}</button>)}</Row>
              </Card>

              <Card title="Комментарий менеджера">
                <textarea className="in" rows={2} key={o.id + "c" + o.comment} defaultValue={o.comment} onBlur={(e) => e.target.value !== o.comment && patch({ comment: e.target.value })} placeholder="Видят только сотрудники" />
              </Card>

              <Card title="История">
                <Log items={o.notes} empty="Пока пусто." />
                <Row><input className="in" style={{ flex: 1, minWidth: 0 }} placeholder="Добавить запись" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn pri" onClick={() => note.trim() && save(() => api.post(`/crm/orders/${open}/notes`, { text: note.trim() })).then(r => { setO(r.data); setNote("") })}>Добавить</button></Row>
              </Card>
            </>
          )}
        </Drawer>
      )}
    </>
  )
}
