"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, Loading, Pill, rub, useFetch, plural, fmtDT } from "@/components/admin/kit"
import { LTYPE } from "@/components/admin/consts"
import { useAdminUi } from "@/components/store/use-admin-ui"

const Attn = ({ href, kind, n, children }) => {
  const router = useRouter()
  return <button type="button" onClick={() => router.push(href)}><Pill kind={kind}>{n}</Pill><span>{children}</span><span>→</span></button>
}

export default function Dash() {
  const { data: d, loading } = useFetch("/crm/dashboard")
  const me = useAdminUi(s => s.me)
  const allowed = (k) => !me || me.sections === "*" || (me.sections || []).includes(k)
  if (loading || !d) return <Loading />

  return (
    <>
      <div className="kpis">
        <div className="kpi"><b>{d.products}</b><span>моделей в каталоге</span></div>
        <div className="kpi"><b>{d.variantsInStock}</b><span>вариантов в наличии</span></div>
        <div className={`kpi${d.variantsOut ? " warn" : ""}`}><b>{d.variantsOut}</b><span>нет в наличии</span></div>
        <div className={`kpi${d.newOrders ? " warn" : ""}`}><b>{d.newOrders}</b><span>новых заказов</span></div>
      </div>

      <div className="grid2">
        <Card title="Требует внимания">
          <div className="attn">
            {d.newOrders > 0 && allowed("orders") && <Attn href="/admin-orders" kind="warn" n={d.newOrders}>Новые заказы ждут звонка менеджера</Attn>}
            {d.newLeads > 0 && allowed("leads") && <Attn href="/admin-leads" kind="warn" n={d.newLeads}>Новые заявки: ремонт, трейд-ин, под заказ</Attn>}
            {d.pendingReviews > 0 && allowed("reviews") && <Attn href="/admin-reviews" kind="warn" n={d.pendingReviews}>Отзывы и вопросы ждут модерации</Attn>}
            {d.watchOpen > 0 && allowed("watch") && <Attn href="/admin-watch" kind="acc" n={d.watchOpen}>Покупатели ждут поступления или снижения цены</Attn>}
            <Attn href="/admin-notify" kind={d.notifyConnected ? "ok" : "warn"} n={d.notifyConnected ? "OK" : "!"}>{d.notifyConnected ? "Заявки приходят в Telegram" : "Подключите заявки в Telegram — заказы не потеряются"}</Attn>
            {d.withoutDescription > 0 && <Attn href="/admin-product" kind="mute" n={d.withoutDescription}>Товаров без описания</Attn>}
            <Attn href="/admin-used" kind="acc" n={d.usedInStock}>Б/у устройств в продаже</Attn>
            {d.variantsOut > 0 && <Attn href="/admin-product" kind="bad" n={d.variantsOut}>Вариантов нет в наличии</Attn>}
          </div>
        </Card>
        <Card title="Последние заявки и заказы">
          {d.latest?.length ? (
            <div className="log">{d.latest.map(l => <div key={l.id}><time>{fmtDT(l.createdAt)}</time><span><b>{LTYPE[l.type]?.[0]} {l.n}</b> · {LTYPE[l.type]?.[1]}{l.name ? ` · ${l.name}` : ""}</span></div>)}</div>
          ) : <p className="muted">Заявок пока нет — они появятся здесь, когда придут с сайта.</p>}
        </Card>
      </div>

      <Card title="Последние 30 дней">
        <div className="kpis">
          <div className="kpi"><b>{rub(d.revenue30)}</b><span>выручка</span></div>
          <div className="kpi"><b>{d.orders30}</b><span>{plural(d.orders30, ["заказ", "заказа", "заказов"])}</span></div>
        </div>
      </Card>

      <Card title="Быстрые действия">
        <div className="row">
          <Link className="btn pri" href="/admin-product">+ Добавить товар</Link>
          <Link className="btn" href="/admin-tg">Обновить цены из Telegram</Link>
          <Link className="btn" href="/admin-price">Наценки за способ оплаты</Link>
          <Link className="btn" href="/admin-content">Тексты на сайте</Link>
        </div>
      </Card>
    </>
  )
}
