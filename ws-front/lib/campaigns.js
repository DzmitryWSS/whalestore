// Promotions on /promo come from the admin («Акции и баннеры»): title, text, link and the dates they run.
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

/** «до 31 октября» from the stored end date (the admin saves the end of that day in UTC, so the date is read in UTC) */
export const untilText = (to) => {
  const d = new Date(to)
  return Number.isNaN(d.getTime()) ? '' : `до ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

/**
 * @param {unknown} list the public `campaign/active` answer
 * @returns {{ id: string, title: string, text: string, link: string, until: string }[]} the promotions for the /promo page that run right now
 */
export const promoCampaigns = (list, now = new Date()) => {
  if (!Array.isArray(list)) return []
  const t = now.getTime()
  return list
    .filter((c) => c && c.on !== false && c.place === 'PROMO' && String(c.title || '').trim())
    .filter((c) => (!c.from || new Date(c.from).getTime() <= t) && (!c.to || new Date(c.to).getTime() >= t))
    .map((c) => ({ id: String(c.id ?? c.title), title: String(c.title).trim(), text: String(c.text || '').trim(), link: String(c.link || '').trim(), until: c.to ? untilText(c.to) : '' }))
}
