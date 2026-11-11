"use client"
import { useEffect, useState } from "react"
import { Card, Drawer, Loading, Log, Pill, Row, TelA, WaA, api, fmtD, rub, save, useFetch } from "@/components/admin/kit"

export default function Customers() {
  const [q, setQ] = useState("")
  const [dq, setDq] = useState("")
  useEffect(() => { const t = setTimeout(() => setDq(q), 300); return () => clearTimeout(t) }, [q])
  const { data, loading } = useFetch(`/crm/customers?q=${encodeURIComponent(dq)}`)
  const [open, setOpen] = useState(null)
  const [c, setC] = useState(null)
  useEffect(() => { if (!open) { setC(null); return } api.get(`/crm/customers/${open}`).then(r => setC(r.data)) }, [open])

  return (
    <>
      <Row between>
        <input className="in" style={{ maxWidth: 320 }} placeholder="Поиск по имени или телефону" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Поиск клиентов" />
        <span className="demo">Собирается автоматически из заказов и заявок.</span>
      </Row>
      {loading && !data ? <Loading /> : (
        <div className="tbl-w"><table className="mcard">
          <thead><tr><th>Клиент</th><th className="num">Заказов</th><th className="num">Сумма</th><th className="num">Заявок</th><th>Заметка</th></tr></thead>
          <tbody>
            {data?.length ? data.map(x => (
              <tr key={x.key} className="click" onClick={() => setOpen(x.key)}>
                <td><b>{x.name || "Без имени"}</b><br /><span className="hint">{x.phone}</span></td>
                <td className="num" data-l="Заказов">{x.orders}</td>
                <td className="num" data-l="Сумма">{rub(x.sum)}</td>
                <td className="num" data-l="Заявок">{x.leads}</td>
                <td className="hint" style={{ maxWidth: 220 }}>{x.note}</td>
              </tr>
            )) : <tr><td colSpan={5} className="empty">Никого не нашли.</td></tr>}
          </tbody>
        </table></div>
      )}

      {open && (
        <Drawer title={c?.name || "Клиент"} onClose={() => setOpen(null)}>
          {!c ? <Loading /> : (
            <>
              <Card>
                <Row between><span className="hint">{c.phone}{c.email ? ` · ${c.email}` : ""}</span><Row><TelA phone={c.phone} /><WaA phone={c.phone} /></Row></Row>
                <label className="fld">Заметка о клиенте
                  <textarea className="in" rows={2} key={c.key + c.note} defaultValue={c.note} placeholder="Например: предпочитает Telegram, постоянный клиент"
                    onBlur={(e) => e.target.value !== c.note && save(() => api.patch(`/crm/customers/${open}/note`, { note: e.target.value })).then(r => setC(r.data))} />
                </label>
              </Card>
              <Card title="Заказы">
                {c.orders.length ? c.orders.map(o => <div className="li-b" key={o.id} style={{ cursor: "default" }}><b>{o.n}</b><span>{fmtD(o.createdAt)} · {o.canceled ? "Отменён" : o.stepName}</span><span>{rub(o.total)}</span></div>) : <p className="muted">Заказов нет.</p>}
              </Card>
              <Card title="Заявки">
                {c.leads.length ? c.leads.map(l => <div className="li-b" key={l.id} style={{ cursor: "default" }}><b>{l.n}</b><span>{fmtD(l.createdAt)} · {l.status}</span><span>{l.type}</span></div>) : <p className="muted">Заявок нет.</p>}
              </Card>
            </>
          )}
        </Drawer>
      )}
    </>
  )
}
