"use client"
import { useState } from "react"
import { Card, Loading, Row, Tabs, useSetting } from "@/components/admin/kit"

export default function Docs() {
  const [tab, setTab] = useState("offer")
  const { value: L, loading, update } = useSetting("legal", { docs: {}, seller: {}, ed: "" })
  if (loading || !L) return <Loading />
  const doc = L.docs?.[tab]
  const sf = (k, label) => <label className="fld" key={k}>{label}<input className="in" value={L.seller?.[k] || ""} onChange={(e) => update(l => { (l.seller = l.seller || {})[k] = e.target.value })} /></label>

  return (
    <>
      <Card title="Реквизиты продавца">
        <p className="muted">Подставляются в оферту, политику, согласие, договоры, акты и чеки.</p>
        <div className="grid2">
          {sf("n", "Полное наименование")}{sf("short", "Краткое (для подписи)")}{sf("inn", "ИНН")}{sf("ogrn", "ОГРНИП / ОГРН")}{sf("addr", "Адрес магазина")}{sf("tel", "Телефон")}{sf("mail", "E-mail")}
          <label className="fld">Дата редакции документов<input className="in" placeholder="7 октября 2026 г." value={L.ed || ""} onChange={(e) => update(l => { l.ed = e.target.value })} /></label>
        </div>
      </Card>
      <Card>
        <Row between>
          <Tabs value={tab} onChange={setTab} label="Документ" items={[["offer", "Оферта"], ["privacy", "Политика ПДн"], ["consent", "Согласие"]]} />
          <button className="btn" onClick={() => update(l => { l.docs[tab].sec.push(["Новый раздел", [""]]) }, true)}>+ Раздел</button>
        </Row>
        <p className="muted">Абзацы разделяйте пустой строкой. После правок обновите дату редакции. Перед публикацией изменения стоит показать юристу.</p>
        {doc ? doc.sec.map((s, i) => (
          <div className="faq-e" key={i}>
            <div className="row" style={{ flexWrap: "nowrap" }}>
              <input className="in" style={{ flex: 1, minWidth: 0, fontWeight: 600 }} value={s[0]} onChange={(e) => update(l => { l.docs[tab].sec[i][0] = e.target.value })} aria-label="Заголовок" />
              <button className="btn sm ghost danger" onClick={() => window.confirm("Удалить раздел?") && update(l => { l.docs[tab].sec.splice(i, 1) }, true)}>Удалить</button>
            </div>
            <textarea className="in" rows={Math.min(10, 2 + s[1].length * 2)} key={tab + i + s[1].join("|").length} defaultValue={s[1].join("\n\n")} aria-label="Текст раздела"
              onBlur={(e) => update(l => { l.docs[tab].sec[i][1] = e.target.value.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean) }, true)} />
          </div>
        )) : <p className="muted">Документ не найден.</p>}
      </Card>
    </>
  )
}
