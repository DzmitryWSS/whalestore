"use client"
import { useState } from "react"
import { Card, Empty, Loading, Pill, Row, Tabs, api, fmtD, save, useFetch } from "@/components/admin/kit"

const ST = { PENDING: ["На модерации", "warn"], PUBLISHED: ["Опубликован", "ok"], HIDDEN: ["Отклонён", "bad"] }

export default function Reviews() {
  const [tab, setTab] = useState("review")
  const [f, setF] = useState("PENDING")
  const { data: revs, setData: setRevs } = useFetch("/review/admin/all")
  const { data: qs, setData: setQs } = useFetch("/question/admin/all")
  const [draft, setDraft] = useState({})
  if (!revs || !qs) return <Loading />

  const list = (tab === "review" ? revs : qs).filter(x => !f || x.status === f)
  const pend = (a) => a.filter(x => x.status === "PENDING").length
  const set = tab === "review" ? setRevs : setQs
  const field = tab === "review" ? "reply" : "answer"

  const moderate = (x, status) => save(() => api.patch(`/${tab}/${x.id}`, { status, [field]: draft[x.id] ?? x[field] }), status === "PUBLISHED" ? "Опубликовано" : "Отклонено").then(r => set(l => l.map(y => (y.id === x.id ? r.data : y)))).catch(() => { })

  return (
    <>
      <Row between>
        <div className="tabs" role="group">
          {[["review", "Отзывы", revs], ["question", "Вопросы", qs]].map(([k, t, a]) => <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k}>{t}{pend(a) ? ` · ${pend(a)} новых` : ""}</button>)}
        </div>
        <Tabs value={f} onChange={setF} items={[["PENDING", "На модерации"], ["PUBLISHED", "Опубликован"], ["HIDDEN", "Отклонён"], ["", "Все"]]} />
      </Row>
      {list.length ? list.map(x => (
        <section className="card rv" key={x.id}>
          <Row between>
            <div>
              <b>{x.productName}</b> · <span className="hint">{fmtD(x.createdAt)}</span>
              {tab === "review" && <div><span className="stars-a" aria-label={`Оценка ${x.rating} из 5`}>{"★★★★★".slice(0, x.rating)}<i>{"★★★★★".slice(x.rating)}</i></span> {x.author}</div>}
            </div>
            <Pill kind={ST[x.status][1]}>{ST[x.status][0]}</Pill>
          </Row>
          <p style={{ margin: 0 }}>{tab === "review" ? x.text : x.question}</p>
          <label className="fld">{tab === "review" ? "Ответ магазина" : "Ответ"}
            <textarea className="in" rows={2} placeholder={tab === "review" ? "Необязательно" : "Ответ появится под вопросом на странице товара"} value={draft[x.id] ?? x[field] ?? ""} onChange={(e) => setDraft({ ...draft, [x.id]: e.target.value })} />
          </label>
          <Row>
            <button className="btn pri" onClick={() => moderate(x, "PUBLISHED")}>Опубликовать</button>
            <button className="btn ghost danger" onClick={() => moderate(x, "HIDDEN")}>Отклонить</button>
          </Row>
        </section>
      )) : <Empty>Здесь пусто.</Empty>}
    </>
  )
}
