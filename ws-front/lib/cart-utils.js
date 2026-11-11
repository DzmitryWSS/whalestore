import { SVC } from './services-data'
import { formatColorName } from './utils'
import { formatMemory } from './format-spec'

export const linePrice = (item) => Number(item?.selectedSimtype?.price ?? item?.selectedVariant?.price ?? item?.product?.variants?.[0]?.price ?? item?.product?.price ?? 0) || 0
export { formatRub as rub, halvaMonthly } from './pricing'

export const plural = (n, forms) => {
  const mod10 = n % 10, mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 19) return forms[2]
  if (mod10 === 1) return forms[0]
  if (mod10 >= 2 && mod10 <= 4) return forms[1]
  return forms[2]
}

// "256 ГБ · Black · eSIM" (smartwatches: diagonal / size)
export const lineLabel = (item) => {
  const v = item?.selectedVariant
  const isWatch = item?.product?.category?.id == 6
  return [
    isWatch ? v?.diagonal : formatMemory(v?.memory?.name),
    isWatch ? v?.size : null,
    formatColorName(item?.selectedColor?.name || v?.color?.name),
    item?.selectedSimtype?.simType?.name,
  ].filter(Boolean).join(' · ')
}

export const lineImage = (item) => item?.selectedVariant?.images?.[0]?.path || item?.product?.variants?.[0]?.images?.[0]?.path || null

const catId = (item) => item?.product?.category?.id ?? item?.product?.categoryId
export const isAccessory = (item) => item?.product?.category?.slug === 'aksessuary' || /аксессуар/i.test(item?.product?.category?.name || '')
export const isPhoneOrTablet = (item) => catId(item) == 1 || catId(item) == 2
export const isTablet = (item) => catId(item) == 2

// price of the devices (accessories excluded) — base for the % warranty
export const deviceSum = (lines) => lines.reduce((t, l) => (isAccessory(l) ? t : t + linePrice(l) * (l.count || 0)), 0)

// services offered for this cart (v2.html: phone/tablet → all, iPad-only ones only with a tablet)
export const servicesFor = (lines, all = SVC) => {
  const hasTablet = lines.some(isTablet)
  return all.filter(x => !x.ipad || hasTablet)
}
