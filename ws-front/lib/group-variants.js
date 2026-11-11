// «Общий каталог» смартфонов: одна вариативная карточка на модель вместо отдельной карточки на каждый вариант (память × цвет × SIM).
// На входе — позиции каталога из flattenProductsAll (одна позиция = один вариант, у него один тип SIM), уже отфильтрованные и отсортированные;
// порядок моделей — по первой встретившейся позиции. На выходе — товары, у которых остались только подходящие под фильтры варианты.
export const baseSlug = (slug) => String(slug || '').split('?')[0]

export const groupByProduct = (items) => {
  const groups = new Map()
  for (const it of items || []) {
    const g = groups.get(it.id) || groups.set(it.id, { first: it, variants: new Map() }).get(it.id)
    for (const v of it.variants || []) {
      const cur = g.variants.get(v.id)
      if (!cur) g.variants.set(v.id, { ...v, simTypes: [...(v.simTypes || [])] })
      else for (const s of v.simTypes || []) if (!cur.simTypes.some((x) => x.id === s.id)) cur.simTypes.push(s)
    }
  }
  return [...groups.values()].map(({ first, variants }) => {
    const list = [...variants.values()]
    return {
      ...first,
      isGrouped: true,
      slug: baseSlug(first.slug), // the card opens the product itself; the product page picks the cheapest variant
      variants: list,
      variantsCount: list.reduce((n, v) => n + Math.max(1, v.simTypes?.length || 0), 0),
    }
  })
}
