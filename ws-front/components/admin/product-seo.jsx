"use client"
// «SEO» block of the product card in the admin: the product's own title / description in search results and «скрыть из поиска».
// Kept in the «seo» setting (seo.products[<slug>]) next to the pages and categories, so no database change is needed.
// Saved automatically, like the other settings; the site picks it up after the cache reset that follows a save.
import { useSetting } from "@/components/admin/kit"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { productTitle } from "@/lib/seo"
import { cleanTitle } from "@/lib/titles"

const Count = ({ len, min, max }) => (
    <span className={`text-xs ${len > max ? "text-red-600" : len && len < min ? "text-amber-600" : "text-gray-500"}`}>{len} / {max}</span>
)

export default function ProductSeo({ slug, title }) {
    const { value: seo, loading, update } = useSetting("seo", { pages: {}, cats: {} })
    if (!slug) return null
    const own = (seo?.products || {})[slug] || {}
    const set = (field, v) => update(s => {
        s.products = s.products || {}
        const next = { ...(s.products[slug] || {}), [field]: v }
        // an entry with nothing in it is removed, so the setting does not grow with empty rows
        if (!String(next.t || "").trim() && !String(next.d || "").trim() && !next.noindex) delete s.products[slug]
        else s.products[slug] = next
    })
    const autoTitle = productTitle(cleanTitle(title || "") || "Модель")

    return (
        <Card>
            <CardHeader>
                <CardTitle>SEO в поиске</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <p className="text-sm text-gray-500">
                    Сохраняется автоматически. Пустое поле — сайт подставит шаблон. Адрес страницы: /product/{slug}
                </p>
                <div>
                    <div className="flex items-center justify-between mb-1">
                        <Label htmlFor="seo-title" className="text-sm font-medium">Title (заголовок в поиске)</Label>
                        <Count len={(own.t || "").length} min={30} max={75} />
                    </div>
                    <Input id="seo-title" disabled={loading} value={own.t || ""} placeholder={autoTitle} onChange={e => set("t", e.target.value)} />
                </div>
                <div>
                    <div className="flex items-center justify-between mb-1">
                        <Label htmlFor="seo-desc" className="text-sm font-medium">Description (текст под заголовком)</Label>
                        <Count len={(own.d || "").length} min={120} max={160} />
                    </div>
                    <Textarea id="seo-desc" disabled={loading} rows={3} className="resize-none" value={own.d || ""}
                        placeholder="Пусто — краткое описание варианта или начало описания товара"
                        onChange={e => set("d", e.target.value)} />
                </div>
                <div className="flex items-start gap-2">
                    <Checkbox id="seo-noindex" disabled={loading} checked={!!own.noindex} onCheckedChange={v => set("noindex", !!v)} />
                    <Label htmlFor="seo-noindex" className="text-sm leading-snug">
                        Скрыть из поиска (noindex) — страница остаётся на сайте, но Яндекс и Google не показывают её в выдаче, её нет в sitemap
                    </Label>
                </div>
            </CardContent>
        </Card>
    )
}
