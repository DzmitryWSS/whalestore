// How memory sizes are written and ordered. Product data holds every spelling that was ever typed in the admin:
// «256 гб», «1 Тб», «16/1Тб», «8/128», «128 GB»… Display and sorting go through these two functions.

const UNIT = { 'гб': 'ГБ', gb: 'ГБ', 'тб': 'ТБ', tb: 'ТБ', 'мб': 'МБ', mb: 'МБ' }

const part = (s) => {
  const m = String(s).trim().replace(',', '.').match(/^(\d+(?:\.\d+)?)\s*([a-zа-яё]+)?$/i)
  return m ? { n: parseFloat(m[1]), unit: m[2] ? UNIT[m[2].toLowerCase()] || null : null } : null
}

/** «256 гб» → «256 ГБ», «1 Тб» → «1 ТБ», «16/1Тб» → «16/1 ТБ», «8/128» stays «8/128» (no unit given); anything unreadable is returned trimmed */
export const formatMemory = (name) => {
  const raw = String(name ?? '').trim()
  if (!raw) return ''
  const parts = raw.split('/').map(part)
  if (parts.some((p) => !p)) return raw
  const last = parts[parts.length - 1]
  return parts.map((p, i) => (i === parts.length - 1 && p.unit ? `${p.n} ${p.unit}` : String(p.n))).join('/')
}

/** storage size in GB (the part after «/» when there is RAM before it), for ordering; unreadable → Infinity */
export const memoryGb = (name) => {
  const parts = String(name ?? '').split('/').map(part)
  if (!parts.length || parts.some((p) => !p)) return Infinity
  const last = parts[parts.length - 1]
  return last.unit === 'ТБ' ? last.n * 1024 : last.unit === 'МБ' ? last.n / 1024 : last.n
}

/** RAM in GB when the name has «RAM/storage» form, else 0 */
const ramGb = (name) => {
  const parts = String(name ?? '').split('/').map(part)
  return parts.length > 1 && parts[0] ? parts[0].n : 0
}

/** ascending by storage, then by RAM; the same size written twice is one entry (first spelling kept, formatted) */
export const sortedMemoryNames = (names) => {
  const seen = new Map()
  for (const n of names) {
    const f = formatMemory(n)
    if (f && !seen.has(f)) seen.set(f, n)
  }
  return [...seen.keys()].sort((a, b) => memoryGb(a) - memoryGb(b) || ramGb(a) - ramGb(b) || a.localeCompare(b, 'ru'))
}

/**
 * Screen diagonal, one way: «6,9″». Accepts what the catalog holds: «6.7 дюйма», «6,6″», «13"», «6.1 дюйм», «6.3», «49 mm»,
 * «7.6″ (основной развёрнутый экран)» (the note after the number is kept). Millimetres stay millimetres («49 мм»). Unreadable → as is.
 */
export const formatDiagonal = (value) => {
  const raw = String(value ?? '').trim()
  if (!raw) return ''
  const m = raw.replace(',', '.').match(/^(\d+(?:\.\d+)?)\s*(?:["″”]|''|дюйм[а-я]*|inch(?:es)?\b)?\s*["″”]?\s*(.*)$/i)
  if (!m) return raw
  const n = String(parseFloat(m[1])).replace('.', ',')
  const rest = m[2].trim()
  if (/^(mm|мм)\.?$/i.test(rest)) return `${n} мм`
  return `${n}″${rest ? ` ${rest}` : ''}`
}
