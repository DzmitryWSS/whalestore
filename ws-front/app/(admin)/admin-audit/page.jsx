"use client"
import { useEffect, useState } from "react"
import { Card, Loading, Row, fmtDT, useFetch } from "@/components/admin/kit"

export default function Audit() {
  const [q, setQ] = useState("")
  const [dq, setDq] = useState("")
  useEffect(() => { const t = setTimeout(() => setDq(q), 300); return () => clearTimeout(t) }, [q])
  const { data, loading } = useFetch(`/audit?limit=200&q=${encodeURIComponent(dq)}`)
  return (
    <Card>
      <Row between><h2>Журнал изменений</h2><input className="in" style={{ maxWidth: 280 }} placeholder="Поиск: имя, раздел, товар" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Поиск по журналу" /></Row>
      <p className="muted">Кто, когда и что поменял: цены, статусы, тексты, документы. Показываем последние 200 записей.</p>
      {loading && !data ? <Loading /> : data?.length ? (
        <div className="tbl-w"><table>
          <thead><tr><th>Когда</th><th>Кто</th><th>Раздел</th><th>Что сделано</th></tr></thead>
          <tbody>{data.map(a => <tr key={a.id}><td className="hint" style={{ whiteSpace: "nowrap" }}>{fmtDT(a.createdAt)}</td><td>{a.user}</td><td>{a.section}</td><td>{a.message}</td></tr>)}</tbody>
        </table></div>
      ) : <p className="muted">Записей пока нет — они появятся после первых изменений.</p>}
    </Card>
  )
}
