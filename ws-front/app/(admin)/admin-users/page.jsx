"use client"
import { useState } from "react"
import { Card, Loading, Pill, Row, Toggle, api, errText, save, useFetch } from "@/components/admin/kit"

const ROLES = [["OWNER", "Владелец"], ["MANAGER", "Менеджер"], ["CONTENT", "Контент-менеджер"]]
const PERM = [["Обзор, заказы, заявки, клиенты", 1, 1, 0], ["Товары и Б/У", 1, 1, 1], ["Цены и способы оплаты", 1, 0, 0], ["Промокоды и сертификаты", 1, 1, 0], ["Витрина, акции, тексты, FAQ, SEO", 1, 0, 1], ["Документы и реквизиты", 1, 0, 1], ["Интеграции, выгрузки, пользователи", 1, 0, 0]]

export default function Users() {
  const { data, setData, loading, reload } = useFetch("/staff")
  const [f, setF] = useState({ name: "", username: "", password: "", role: "MANAGER" })
  const [err, setErr] = useState("")
  if (loading || !data) return <Loading />

  const patch = (u, body) => save(() => api.patch(`/staff/${u.id}`, body)).then(r => setData(l => l.map(x => (x.id === u.id ? r.data : x)))).catch((e) => { setErr(errText(e)); reload() })
  const add = () => {
    setErr("")
    if (!f.name.trim() || f.username.trim().length < 3 || f.password.length < 6) { setErr("Укажите имя, логин (от 3 символов) и пароль (от 6)"); return }
    save(() => api.post("/staff", { ...f, name: f.name.trim(), username: f.username.trim() }), "Сотрудник добавлен").then(r => { setData(l => [...l, r.data]); setF({ name: "", username: "", password: "", role: "MANAGER" }) }).catch(e => setErr(errText(e)))
  }

  return (
    <>
      <Card title="Сотрудники">
        <p className="muted">У каждого свой вход через страницу /admin-login. Пароль задаёт владелец; сменить его можно кнопкой справа.</p>
        <div className="tbl-w"><table>
          <thead><tr><th>Имя</th><th>Логин</th><th>Роль</th><th>Доступ</th><th></th></tr></thead>
          <tbody>{data.map(u => (
            <tr key={u.id}>
              <td><input className="in" style={{ minWidth: 180 }} defaultValue={u.name} onBlur={(e) => e.target.value.trim() && e.target.value !== u.name && patch(u, { name: e.target.value.trim() })} aria-label="Имя" /></td>
              <td>{u.username}</td>
              <td><select className="sel" value={u.role} onChange={(e) => patch(u, { role: e.target.value })} aria-label="Роль">{ROLES.map(r => <option key={r[0]} value={r[0]}>{r[1]}</option>)}</select></td>
              <td><Toggle checked={u.active} onChange={(v) => patch(u, { active: v })} label="Доступ включён" /></td>
              <td><Row style={{ gap: 6 }}>
                <button className="btn sm" onClick={() => { const p = window.prompt("Новый пароль (от 6 символов)"); if (p && p.length >= 6) patch(u, { password: p }); }}>Сменить пароль</button>
                <button className="btn sm ghost danger" onClick={() => window.confirm("Удалить сотрудника?") && save(() => api.delete(`/staff/${u.id}`), "Удалён").then(() => setData(l => l.filter(x => x.id !== u.id))).catch(e => setErr(errText(e)))}>Удалить</button>
              </Row></td>
            </tr>
          ))}</tbody>
        </table></div>
        <h3 style={{ margin: "8px 0 0" }}>Новый сотрудник</h3>
        <Row>
          <input className="in" style={{ width: 180 }} placeholder="Имя" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Имя" />
          <input className="in" style={{ width: 180 }} placeholder="Логин" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} aria-label="Логин" autoComplete="off" />
          <input className="in" style={{ width: 160 }} type="password" placeholder="Пароль" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} aria-label="Пароль" autoComplete="new-password" />
          <select className="sel" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} aria-label="Роль">{ROLES.map(r => <option key={r[0]} value={r[0]}>{r[1]}</option>)}</select>
          <button className="btn pri" onClick={add}>+ Сотрудник</button>
        </Row>
        {err && <span className="hint" style={{ color: "var(--bad)" }}>{err}</span>}
      </Card>
      <Card title="Что может каждая роль">
        <div className="tbl-w"><table>
          <thead><tr><th>Раздел</th><th>Владелец</th><th>Менеджер</th><th>Контент</th></tr></thead>
          <tbody>{PERM.map(r => <tr key={r[0]}><td>{r[0]}</td>{[1, 2, 3].map(j => <td key={j}>{r[j] ? <Pill kind="ok">да</Pill> : <Pill kind="mute">нет</Pill>}</td>)}</tr>)}</tbody>
        </table></div>
      </Card>
    </>
  )
}
