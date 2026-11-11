"use client"
import { Card, Loading, move, useSetting } from "@/components/admin/kit"

export default function Faq() {
  const { value: faq, loading, update } = useSetting("faq", [])
  const { value: bot, update: updBot } = useSetting("bot", { greet: "", tone: "", rules: "" })
  if (loading || !faq || !bot) return <Loading />
  return (
    <>
      <div className="grid2">
        <Card title="Консультант на сайте">
          <label className="fld">Приветствие<textarea className="in" rows={2} value={bot.greet} onChange={(e) => updBot(b => { b.greet = e.target.value })} /></label>
          <label className="fld">Тон и манера<textarea className="in" rows={3} value={bot.tone} onChange={(e) => updBot(b => { b.tone = e.target.value })} /></label>
          <label className="fld">Правила — чего не делать, по строке на правило<textarea className="in" rows={5} value={bot.rules} onChange={(e) => updBot(b => { b.rules = e.target.value })} /></label>
          <span className="hint">Консультант отвечает по каталогу, ценам и этим правилам. Вопросы и ответы ниже он тоже знает.</span>
        </Card>
        <Card title="Как это видит покупатель">
          <div className="bot-prev"><div className="bp-m">{bot.greet}</div><div className="bp-u">Есть iPhone 17 Pro в наличии?</div><div className="bp-m">Да, iPhone 17 Pro есть в магазине на Бухарестской. Подсказать цену по нужной памяти?</div></div>
        </Card>
      </div>
      <Card title="Вопросы и ответы" right={<button className="btn" onClick={() => update(f => { f.push({ q: "Новый вопрос", a: "" }) }, true)}>+ Вопрос</button>}>
        <p className="muted">Страница «Вопросы и ответы», блок на главной и микроразметка для Яндекса.</p>
        {faq.map((x, i) => (
          <div className="faq-e" key={i}>
            <div className="row" style={{ flexWrap: "nowrap" }}>
              <input className="in" style={{ flex: 1, minWidth: 0, fontWeight: 600 }} value={x.q} onChange={(e) => update(f => { f[i].q = e.target.value })} aria-label="Вопрос" />
              <button className="btn sm" aria-label="Выше" disabled={!i} onClick={() => update(f => { move(f, i, -1) }, true)}>▲</button>
              <button className="btn sm" aria-label="Ниже" disabled={i >= faq.length - 1} onClick={() => update(f => { move(f, i, 1) }, true)}>▼</button>
              <button className="btn sm ghost danger" onClick={() => window.confirm("Удалить вопрос?") && update(f => { f.splice(i, 1) }, true)}>Удалить</button>
            </div>
            <textarea className="in" rows={2} placeholder="Ответ" value={x.a} onChange={(e) => update(f => { f[i].a = e.target.value })} />
          </div>
        ))}
      </Card>
    </>
  )
}
