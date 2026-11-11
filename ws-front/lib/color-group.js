import { formatColorName } from './utils.js'

// Colour names in the catalog come in two languages and many spellings («Cosmic Orange», «Black», «Черный (Black)», «Голубой (Glacier)»).
// The cards keep the manufacturer's name; the FILTER groups them into plain Russian colours so «White» and «Белый» are one entry.
// Only names whose colour is unambiguous are grouped: anything else (Desert Titanium, Natural Titanium, Sunset…) stays under its own name
// — a colour is never guessed. Order matters: the first matching rule wins.
const RULES = [
  ['Чёрный', /black|чер[нн]|jet\b/i],
  ['Белый', /white|бел/i],
  ['Серебристый', /silver|серебр/i],
  ['Серый', /gr[ae]y|серый/i],
  ['Голубой', /ice blue|mist blue|sky blue|голуб|glacier|небесно/i],
  ['Синий', /blue|син|navy|ultramarine/i],
  ['Оранжевый', /orange|оранж/i],
  ['Красный', /\bred\b|красн/i],
  ['Бордовый', /burgundy|бордов/i],
  ['Розовый', /pink|розов|rose/i],
  ['Фиолетовый', /violet|purple|фиолет|лилов|lavender|лаванд/i],
  ['Зелёный', /green|зел[её]н|sage|mint|мят/i],
  ['Жёлтый', /yellow|ж[её]лт/i],
  ['Золотой', /gold|золот/i],
  ['Коричневый', /brown|коричн/i],
  ['Бирюзовый', /teal|бирюз/i],
]

/** @returns {{ label: string, grouped: boolean }} the filter entry for a colour name; `grouped: false` = kept under its own name */
export const colorGroup = (name) => {
  const raw = String(name ?? '').trim()
  if (!raw) return { label: '', grouped: false }
  for (const [label, re] of RULES) if (re.test(raw)) return { label, grouped: true }
  return { label: formatColorName(raw) || raw, grouped: false }
}
