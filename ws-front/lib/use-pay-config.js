"use client"
import useSiteSetting from './use-site-setting'
import { payMethods, setPayConfig } from './pricing'

// Payment-method markups from the admin («Цены и оплата»). Call it in a component that shows prices:
// it applies the setting to lib/pricing.js (so payPrice / halvaMonthly use it) and re-renders when it arrives.
// Returns the methods the buyer may choose (the admin can switch a method off; cash is always available).
export default function usePayConfig() {
  const setting = useSiteSetting('price', null)
  setPayConfig(setting)
  return payMethods().filter(m => m.on || m.k === 'cash')
}
