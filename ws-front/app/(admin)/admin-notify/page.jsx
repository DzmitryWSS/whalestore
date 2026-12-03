"use client"
import { useState } from "react"
import Link from "next/link"
import { Card, Hint, Loading, Pill, Row, api, errText, save, useSetting } from "@/components/admin/kit"
import { useAdminUi } from "@/components/store/use-admin-ui"

const NEV = [
  ["order", "Новый заказ", "🛒", "Корзина и оформление заказа, включая Б/У технику и услуги настройки"],
  ["repair", "Заявка на ремонт", "🔧", "Запись со страницы «Ремонт»: устройство, поломка, ориентир цены, когда удобно"],
  ["special", "Привезти под заказ", "📦", "«Нет нужного устройства — привезём»: что привезти, пожелания, как связаться"],
  ["trade", "Заявка на трейд-ин", "🔄", "Калькулятор трейд-ина: модель, память, состояние, что хочет купить"],
  ["quick", "Быстрая оценка", "⚡", "Короткая форма на главной: модель и телефон"],
  ["qa", "Вопрос о товаре", "❓", "Покупатель спросил на странице товара — нужно ответить"],
  ["chat", "Чат с консультантом", "💬", "Одно сообщение с перепиской, когда посетитель оставил контакт. Чаты без контакта — только в разделе «Заявки»"],
]
const SAMPLE = {
  order: [["Клиент", "Анна"], ["Телефон", "+7 921 555-12-34"], ["Получение", "Курьер: Бухарестская 72, кв. 15"], ["Товары", "iPhone 17 Pro Max (256 ГБ · Cosmic Orange) — 1 × 111 590 ₽ = 111 590 ₽"], ["Итого", "111 590 ₽"]],
  repair: [["Устройство", "iPhone 14 Pro"], ["Работа", "Экран (оригинал)"], ["Ориентир по цене", "19 600 ₽"], ["Удобно приехать", "Сегодня"], ["Имя", "Олег"], ["Телефон", "+7 921 000-11-22"]],
  special: [["Что привезти", "Samsung Galaxy Z Fold 7 · 512 ГБ"], ["Пожелания", "Чёрный, нужен до пятницы"], ["Имя", "Анна"], ["Телефон", "+7 921 555-12-34"]],
  trade: [["Устройство", "iPhone 14 Pro · 256 ГБ"], ["Состояние", "Хорошее"], ["Оценка", "34 000 ₽"], ["Хочет купить", "iPhone 17 Pro Max"], ["Имя", "Игорь"], ["Телефон", "+7 911 222-33-44"]],
  quick: [["Тип устройства", "Смартфон"], ["Модель", "iPhone 13, 128 ГБ"], ["Телефон", "+7 999 000-11-22"]],
  qa: [["Товар", "iPhone Air"], ["Вопрос", "Есть ли в наличии белый 512?"]],
  chat: [["Имя", "Иван"], ["Контакт", "+7 921 555-12-34"], ["Страница", "/product/apple-iphone-18-pro"], ["Переписка", "Можно забрать сегодня после 19:00?"]],
}
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))

export default function Notify() {
  const { value: n, loading, update } = useSetting("notify", { token: "", chat: "", connected: false, ev: {}, buttons: true, log: [] })
  const [pv, setPv] = useState("order")
  const [busy, setBusy] = useState(false)
  if (loading || !n) return <Loading />
  const token = n.token
  const e = NEV.find(x => x[0] === pv)
  const time = new Date().toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
  const html = `<b>${e[2]} ${e[1]}</b><br><br>` + SAMPLE[pv].map(r => `<b>${esc(r[0])}:</b> ${esc(r[1])}`).join("<br>") + `<br><br><i>whalestore.ru · ${time}</i>`

  const connect = async () => {
    setBusy(true)
    try { await save(() => api.post("/notify/test"), "Тест отправлен"); window.location.reload() }
    catch { /* error is shown in the top bar */ }
    finally { setBusy(false) }
  }

  return (
    <>
      <Card title="Куда приходят заявки" right={n.connected ? <Pill kind="ok">Подключено · {n.chat}</Pill> : <Pill kind="warn">Не подключено</Pill>}>
        <p className="muted">Каждый заказ и заявка с сайта сразу приходят сообщением в вашу группу в Telegram. Менеджеры видят их на телефоне и нажимают «Взял в работу», чтобы не звонить клиенту вдвоём.</p>
        <p className="hint" style={{ margin: 0 }}>Если токен и группа не указаны здесь, сервер использует TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID из своего .env — заявки уже приходят в эту группу.</p>
        <div className="steps">
          <div className="step"><b>Бот</b>
            <><label className="fld">Токен бота<input className="in" value={n.token || ""} onChange={(ev) => update(x => { x.token = ev.target.value })} placeholder="Используется бот сервера (.env)" autoComplete="off" /></label><span className="hint">Можно оставить пустым — тогда используется бот из .env сервера. Другой бот: @BotFather → /newbot.</span></>
          </div>
          <div className="step"><b>Группа для заявок</b><span className="hint">Создайте группу «Заявки Whale Store», добавьте туда бота и менеджеров. Отправьте в группу /id — бот ответит номером группы.</span>
            <label className="fld">ID группы<input className="in" value={n.chat || ""} onChange={(ev) => update(x => { x.chat = ev.target.value })} placeholder="-1001234567890" inputMode="numeric" /></label></div>
          <div className="step"><b>Проверка</b><span className="hint">Отправим тестовое сообщение в группу, чтобы убедиться, что всё работает.</span>
            <button className="btn pri" disabled={busy || !n.chat} onClick={connect}>{n.connected ? "Отправить тест ещё раз" : "Подключить и отправить тест"}</button></div>
        </div>
      </Card>

      <div className="grid2">
        <Card title="Какие заявки присылать">
          <div className="nev">
            {NEV.map(ev => (
              <label className="nev-i" key={ev[0]}><span><b>{ev[2]} {ev[1]}</b><span className="hint">{ev[3]}</span></span>
                <span className="tgl"><input type="checkbox" checked={n.ev?.[ev[0]] !== false} onChange={(x) => update(s => { (s.ev = s.ev || {})[ev[0]] = x.target.checked }, true)} aria-label={ev[1]} /><i></i></span></label>
            ))}
            <label className="nev-i"><span><b>Кнопки под сообщением</b><span className="hint">«Взял в работу» отмечает, кто из менеджеров занялся заявкой; «Открыть в админке» ведёт в карточку заказа.</span></span>
              <span className="tgl"><input type="checkbox" checked={n.buttons !== false} onChange={(x) => update(s => { s.buttons = x.target.checked }, true)} aria-label="Кнопки под сообщением" /><i></i></span></label>
          </div>
        </Card>
        <Card title="Как выглядит сообщение" right={<select className="sel" value={pv} onChange={(x) => setPv(x.target.value)} aria-label="Тип заявки">{NEV.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select>}>
          <div className="tgchat"><div className="tgbub" dangerouslySetInnerHTML={{ __html: html }} />{n.buttons !== false && <div className="tgbtns"><span>✅ Взял в работу</span><span>Открыть в админке ↗</span></div>}</div>
          <span className="hint">Телефон в сообщении нажимается — сразу звонок клиенту.</span>
        </Card>
      </div>

      <Card title="Журнал">
        {n.log?.length ? <div className="log">{n.log.slice(0, 8).map((l, i) => <div key={i}><time>{l.t}</time><span>{l.s}</span></div>)}</div> : <p className="muted">Здесь будет видно, какие заявки ушли в Telegram и не было ли ошибок доставки.</p>}
        <details><summary className="hint" style={{ cursor: "pointer" }}>Для разработчика</summary>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}><span className="hint">Формы сайта отправляют заявку на сервер — <span className="code" style={{ display: "inline", padding: "1px 6px" }}>POST /api/lead</span>. Сервер сначала сохраняет её в базу, затем отправляет в группу через <span className="code" style={{ display: "inline", padding: "1px 6px" }}>sendMessage</span> с parse_mode HTML. Токен бота хранится только на сервере. Если Telegram недоступен — заявка всё равно сохранена, повторить отправку можно кнопкой в карточке заявки. Для кнопки «Взял в работу» нужен webhook: TELEGRAM_WEBHOOK_URL в .env сервера.</span></div></details>
      </Card>
    </>
  )
}
