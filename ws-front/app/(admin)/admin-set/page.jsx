"use client"
import { Card, Loading, useSetting } from "@/components/admin/kit"

export default function Integrations() {
  const { value: f, loading, update } = useSetting("feeds", { yml: "", xml: "" })
  if (loading || !f) return <Loading />
  return (
    <>
      <Card title="Источники каталога">
        <div className="grid2">
          <label className="fld">YML-фид<input className="in" value={f.yml} onChange={(e) => update(x => { x.yml = e.target.value })} /></label>
          <label className="fld">XML-фид<input className="in" value={f.xml} onChange={(e) => update(x => { x.xml = e.target.value })} /></label>
        </div>
        <span className="hint">Каталог из фида и цены из Telegram работают вместе: фид создаёт товары, прайс обновляет цены и наличие.</span>
      </Card>
      <Card title="Как это хранится">
        <p className="muted">Все настройки панели (тексты, доставка, бонусы, услуги, FAQ, SEO, документы, ремонт, трейд-ин, наценки) хранятся в базе ws-b — таблица SiteSetting — и отдаются сайту через <code>/api/settings/public</code>. Заявки, заказы и клиенты — в таблицах Lead и Customer.</p>
      </Card>
    </>
  )
}
