"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Database } from "lucide-react"
import { ADMIN_NAV, DICT_NAV } from "@/components/admin/nav"
import { useAdminUi } from "@/components/store/use-admin-ui"
import { api } from "@/components/admin/kit"

// kept for old imports
export const sidebarLinks = DICT_NAV.map(n => ({ label: n.t, path: n.href }))

const Sidebar = () => {
  const pathname = usePathname()
  const me = useAdminUi(s => s.me)
  const [counts, setCounts] = useState({})

  useEffect(() => {
    if (!me) return
    api.get("/crm/dashboard").then(r => setCounts(r.data || {})).catch(() => { })
  }, [me, pathname])

  const allowed = (k) => !me || me.sections === "*" || (me.sections || []).includes(k)
  let lastHdr = null
  const items = []
  ADMIN_NAV.forEach((n, i) => {
    if (n.hdr) { lastHdr = n; return }
    if (!allowed(n.k)) return
    if (lastHdr) { items.push(<div className="hdr" key={`h${i}`}>{lastHdr.hdr}</div>); lastHdr = null }
    const Icon = n.icon
    const cnt = n.badge ? counts[n.badge] : 0
    items.push(
      <Link href={n.href} key={n.k} className="nav-b" aria-current={pathname === n.href ? "page" : undefined}>
        <Icon size={18} strokeWidth={2} />
        {n.t}
        {cnt ? <span className="cnt">{cnt}</span> : null}
      </Link>
    )
  })

  return (
    <aside className="side" id="side" aria-label="Разделы">
      <div className="brand"><i>W</i><div>Whale Store<small>Панель управления</small></div></div>
      {items}
      {me?.sections === "*" && (
        <>
          <div className="hdr">Справочники</div>
          {DICT_NAV.map(n => (
            <Link href={n.href} key={n.href} className="nav-b" aria-current={pathname === n.href ? "page" : undefined}>
              <Database size={18} strokeWidth={2} />{n.t}
            </Link>
          ))}
        </>
      )}
    </aside>
  )
}

export default Sidebar
