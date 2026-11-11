"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import Cookies from "js-cookie"
import { titleOf } from "@/components/admin/nav"
import { useAdminUi } from "@/components/store/use-admin-ui"

const ROLE = { OWNER: "Владелец", MANAGER: "Менеджер", CONTENT: "Контент-менеджер" }

const AdminNavbar = () => {
  const pathname = usePathname()
  const router = useRouter()
  const { state, msg, me } = useAdminUi()

  const logout = () => { Cookies.remove("a-token"); router.push("/admin-login") }

  return (
    <header className="top">
      <button className="btn sm burger" aria-label="Меню" onClick={() => document.getElementById("side")?.classList.toggle("open")}>☰</button>
      <h1>{titleOf(pathname)}</h1>
      <span className="sp"></span>
      <span className="save"><i style={{ background: state === "error" ? "var(--bad)" : state === "saving" ? "var(--warn)" : undefined }}></i>{state === "idle" ? "Все изменения сохранены" : msg}</span>
      {me && <span className="who-l"><span>Вы:</span><b>{me.name}</b> · {ROLE[me.role] || me.role}</span>}
      <button className="btn sm" onClick={logout}>Выйти</button>
      <Link className="btn sm site-l" href="/" target="_blank" rel="noopener">Открыть сайт ↗</Link>
    </header>
  )
}

export default AdminNavbar
