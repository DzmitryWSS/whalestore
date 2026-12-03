"use client"
import { PHONES } from './accessories-data'
import useSiteSetting from './use-site-setting'

// Accessory settings from the admin («Аксессуары»), public: /settings/public/acckinds and /settings/public/accphones.

// kinds inside a type: [{ id, sub, name }] — «Чехлы» → Clear Case, Silicone Case… Empty until the owner adds them.
export function useAccKinds() {
  const v = useSiteSetting('acckinds', null)
  return Array.isArray(v?.kinds) ? v.kinds.filter(k => k && k.id && k.sub && k.name) : []
}

// phones of the «Для какого телефона?» pick and the admin form. The built-in list is used until the owner saves their own;
// the shared PHONES array is replaced in place so the title matching (phoneKeyOf) sees the same list.
export function usePhones() {
  const v = useSiteSetting('accphones', null)
  const list = Array.isArray(v?.phones) ? v.phones.filter(p => Array.isArray(p) && p[0] && p[1]) : null
  if (list?.length && list.map(p => p.join('|')).join() !== PHONES.map(p => p.join('|')).join()) PHONES.splice(0, PHONES.length, ...list)
  return PHONES
}
