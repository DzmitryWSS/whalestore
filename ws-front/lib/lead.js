import { axiosClient } from '@/http/axios'
import { reachMetrikaGoal } from '@/components/helpers/metrika'

// Metrika goals of the «Заявка или заказ» composite goal, by lead type (an order has its own, with e-commerce, in the checkout)
const LEAD_GOAL = { TRADE: 'tradein_lead', QUICK: 'tradein_lead', HELP: 'form_lead', SPECIAL: 'form_lead', REPAIR: 'form_lead', PICKER: 'form_lead', CHAT: 'form_lead', OTHER: 'form_lead' }

// Every site form goes through here: ws-b saves the lead to the DB first, then posts it to the managers' Telegram group.
// type: ORDER | TRADE | QUICK | QA | SPECIAL | REPAIR | HELP | PICKER | CHAT | OTHER
// rows: [[label, value], ...] — shown to the manager in this order
export async function sendLead(type, rows, { name, phone, email, consent, totalSum, payload, address, promoCode } = {}) {
  const clean = rows
    .filter(([, v]) => v !== '' && v != null && v !== false)
    .map(([k, v]) => ({ k, v: String(v) }))
  const { data } = await axiosClient.post('/lead', {
    type,
    name: name || undefined,
    phone: phone || undefined,
    email: email || undefined,
    consent: consent ?? undefined,
    totalSum: totalSum != null ? Math.round(totalSum) : undefined,
    source: typeof window !== 'undefined' ? window.location.pathname + window.location.search : undefined,
    rows: clean,
    payload,
    address: address || undefined,
    promoCode: promoCode || undefined,
  })
  if (LEAD_GOAL[type]) reachMetrikaGoal(LEAD_GOAL[type], { type }) // only after the server accepted the lead
  return data
}
