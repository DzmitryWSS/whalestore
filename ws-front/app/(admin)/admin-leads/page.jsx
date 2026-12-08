"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, Drawer, Empty, Loading, Log, Pill, Row, Select, TelA, WaA, api, errText, fmtDT, save, useFetch } from "@/components/admin/kit"
import { LST, LST_NAME, LTYPE, lcls } from "@/components/admin/consts"

export default function Leads() {
  const router = useRouter()
  const [st, setSt] = useState("")
  const [ty, setTy] = useState("")
  const { data, loading, reload } = useFetch(`/crm/leads?${st ? `status=${st}&` : ""}${ty ? `type=${ty}` : ""}`)
  const { data: allData } = useFetch("/crm/leads")
  const [open, setOpen] = useState(null) // lead id
  const [lead, setLead] = useState(null)
  const [note, setNote] = useState("")
  const [staff, setStaff] = useState([])
  useEffect(() => { api.get("/staff/names").then(r => setStaff(r.data)).catch(() => { }) }, [])
  useEffect(() => { if (!open) { setLead(null); return } api.get(`/crm/leads/${open}`).then(r => setLead(r.data)) }, [open])

  const counts = allData?.counts || {}
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const patch = (body) => save(() => api.patch(`/crm/leads/${open}`, body)).then(r => { setLead(r.data); reload() })
  const addNote = () => { if (!note.trim()) return; save(() => api.post(`/crm/leads/${open}/notes`, { text: note.trim() })).then(r => { setLead(r.data); setNote("") }) }
  const resend = () => save(() => api.post(`/crm/leads/${open}/resend`), "Отправлено в Telegram").then(r => { setLead(r.data); reload() }).catch(() => { })
  const toOrder = () => save(() => api.post(`/crm/leads/${open}/to-order`), "Заказ создан").then(() => router.push("/admin-orders")).catch(() => { })

  return (
    <>
      <Row between>
        <div className="tabs" role="group" aria-label="Статус">
          <button onClick={() => setSt("")} aria-pressed={st === ""}>Все {total}</button>
          {LST.filter(([k]) => k !== "SPAM" || counts.SPAM).map(([k, t]) => <button key={k} onClick={() => setSt(k)} aria-pressed={st === k}>{t} {counts[k] || 0}</button>)}
        </div>
      </Row>
      <Row>
        <button className="chip-b" onClick={() => setTy("")} aria-pressed={ty === ""}>Все типы</button>
        {Object.keys(LTYPE).filter(k => k !== "ORDER").map(k => <button key={k} className="chip-b" onClick={() => setTy(k)} aria-pressed={ty === k}>{LTYPE[k][0]} {LTYPE[k][1]}</button>)}
      </Row>

      {loading && !data ? <Loading /> : (
        <div className="tbl-w"><table className="mcard">
          <thead><tr><th>Заявка</th><th>Тип</th><th>Клиент</th><th>Суть</th><th>Ответственный</th><th>Статус</th></tr></thead>
          <tbody>
            {data?.data?.length ? data.data.map(l => (
              <tr key={l.id} className="click" onClick={() => setOpen(l.id)}>
                <td><b>{l.n}</b><br /><span className="hint">{fmtDT(l.createdAt)}</span></td>
                <td>{LTYPE[l.type]?.[0]} {LTYPE[l.type]?.[1]}</td>
                <td>{l.name || "—"}<br /><span className="hint">{l.phone || "—"}</span></td>
                <td style={{ maxWidth: 300 }}>{(l.rows || []).slice(0, 2).map((r, i) => <span key={i}><span className="hint">{r.k}:</span> {r.v}<br /></span>)}</td>
                <td data-l="Ответственный">{l.assignee || "—"}</td>
                <td><Pill kind={lcls(l.status)}>{LST_NAME[l.status]}</Pill></td>
              </tr>
            )) : <tr><td colSpan={6} className="empty">Заявок нет.</td></tr>}
          </tbody>
        </table></div>
      )}

      {open && (
        <Drawer title={lead ? `${LTYPE[lead.type]?.[0]} ${lead.n} · ${LTYPE[lead.type]?.[1]}` : "Заявка"} onClose={() => setOpen(null)}>
          {!lead ? <Loading /> : (
            <>
              <Card>
                <Row between>
                  <div><b style={{ fontSize: 17 }}>{lead.name || "Без имени"}</b><div className="hint">{lead.phone || "телефон не указан"} · {fmtDT(lead.createdAt)}</div></div>
                  <Row><TelA phone={lead.phone} /><WaA phone={lead.phone} /></Row>
                </Row>
                <dl className="kv">{lead.rows.map((r, i) => <div key={i} style={{ display: "contents" }}><dt>{r.k}</dt><dd>{r.v}</dd></div>)}</dl>
                {lead.tgStatus === "FAILED" && <Row between><p className="hint" style={{ color: "var(--bad)", margin: 0 }}>В Telegram не отправилось — заявка сохранена здесь. Сервер сам повторит отправку в течение 48 часов.</p><button className="btn" onClick={resend}>Отправить ещё раз</button></Row>}
              </Card>
              {lead.messages?.length > 0 && (
                <Card title="Переписка в чате">
                  <div className="log">{lead.messages.map((m, i) => <div key={i}><time>{fmtDT(m.at)}</time><span><b>{m.role === "user" ? "👤 Посетитель" : "🤖 Бот"}:</b> {m.text}</span></div>)}</div>
                </Card>
              )}
              <Card>
                <div className="grid2">
                  <label className="fld">Статус<Select value={lead.status} onChange={(v) => patch({ status: v })} options={LST} /></label>
                  <label className="fld">Ответственный<Select value={lead.assignee || ""} onChange={(v) => patch({ assignee: v })} options={[["", "— не назначен —"], ...staff.map(n => [n, n])]} /></label>
                </div>
                {lead.type !== "QA" && <button className="btn" onClick={toOrder} style={{ alignSelf: "flex-start" }}>Создать заказ из заявки</button>}
              </Card>
              <Card title="Комментарии">
                <Log items={lead.notes} empty="Пока нет. Запишите, о чём договорились, — коллеги увидят." />
                <Row><input className="in" style={{ flex: 1, minWidth: 0 }} placeholder="Например: перезвонить в 18:00" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addNote()} /><button className="btn pri" onClick={addNote}>Добавить</button></Row>
              </Card>
            </>
          )}
        </Drawer>
      )}
    </>
  )
}
