"use client"
import { useState } from "react"
import { Card, Loading, Row, Tabs, plural, rub, useFetch } from "@/components/admin/kit"
import { LTYPE } from "@/components/admin/consts"

const HBars = ({ rows, unit }) => {
  const m = Math.max(1, ...rows.map(r => r[1]))
  return <div className="hbars">{rows.map(r => <div className="hb" key={r[0]} title={`${r[0]}: ${r[1]}${unit}`}><span>{r[0]}</span><i style={{ width: `${Math.round((r[1] / m) * 100)}%` }}></i><b>{r[1]}{unit}</b></div>)}</div>
}

export default function Reports() {
  const [days, setDays] = useState(30)
  const { data: d, loading } = useFetch(`/crm/reports?days=${days}`)
  if (loading && !d) return <Loading />
  if (!d) return null
  const max = Math.max(1, ...d.byDay.map(x => x.sum))

  return (
    <>
      <Row between><Tabs label="Период" value={days} onChange={setDays} items={[[7, "7 дней"], [14, "14 дней"], [30, "30 дней"], [90, "90 дней"]]} /></Row>
      <div className="kpis">
        <div className="kpi"><b>{rub(d.sum)}</b><span>выручка</span></div>
        <div className="kpi"><b>{d.cnt}</b><span>{plural(d.cnt, ["заказ", "заказа", "заказов"])} · средний чек {rub(d.avg)}</span></div>
        <div className="kpi"><b>{d.leadsConversion}%</b><span>заявок стали продажей</span></div>
      </div>
      <Card title="Выручка по дням">
        <div className="bars" role="img" aria-label={`Выручка по дням за ${days} дней`}>
          {d.byDay.map(x => {
            const dd = `${x.d.slice(8)}.${x.d.slice(5, 7)}`
            return <div className="bar" key={x.d} title={`${dd}: ${rub(x.sum)} · ${x.cnt} заказ.`}><i style={{ height: `${Math.max(2, Math.round((x.sum / max) * 100))}%` }}></i><span>{d.byDay.length <= 14 || +x.d.slice(8) % 5 === 0 ? dd : ""}</span></div>
          })}
        </div>
        <span className="hint">Наведите на столбик — сумма и число заказов за день.</span>
      </Card>
      <div className="grid2">
        <Card title="Способы оплаты, % заказов">{d.pay.length ? <HBars rows={d.pay} unit="%" /> : <p className="muted">Пока нет заказов.</p>}</Card>
        <Card title="Популярные товары, продаж">{d.top.length ? <HBars rows={d.top} unit="" /> : <p className="muted">Пока нет заказов.</p>}</Card>
      </div>
      <Card title="Заявки по типам">
        <div className="tbl-w"><table>
          <thead><tr><th>Тип</th><th className="num">Всего</th><th className="num">В работе</th><th className="num">Успешно</th><th className="num">Конверсия</th></tr></thead>
          <tbody>{d.leadTypes.length ? d.leadTypes.map(t => <tr key={t.type}><td>{LTYPE[t.type]?.[0]} {LTYPE[t.type]?.[1]}</td><td className="num">{t.all}</td><td className="num">{t.work}</td><td className="num">{t.ok}</td><td className="num">{t.all ? `${t.conv}%` : "—"}</td></tr>) : <tr><td colSpan={5} className="empty">Заявок за период нет.</td></tr>}</tbody>
        </table></div>
      </Card>
    </>
  )
}
