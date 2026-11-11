// Search: clients type model names in Russian ("айфон 18 про макс"), the catalog titles are Latin.
const DICT = {
  'айфон': 'iphone', 'айфонъ': 'iphone', 'аифон': 'iphone',
  'самсунг': 'samsung', 'самсунк': 'samsung',
  'эпл': 'apple', 'эппл': 'apple', 'апл': 'apple', 'яблоко': 'apple', 'яблочный': 'apple',
  'про макс': 'pro max', 'промакс': 'pro max', 'про': 'pro', 'макс': 'max', 'мини': 'mini', 'плюс': 'plus', 'ультра': 'ultra',
  'се': 'se', 'эйр': 'air', 'аир': 'air',
  'галакси': 'galaxy', 'галкси': 'galaxy', 'гэлакси': 'galaxy',
  'з флип': 'z flip', 'зфлип': 'z flip', 'з фолд': 'z fold', 'зфолд': 'z fold',
  'с 26': 's26', 'с26': 's26', 'с 25': 's25', 'с25': 's25', 'с 24': 's24', 'с24': 's24',
  'пиксель': 'pixel', 'пиксел': 'pixel',
  'плейстейшен': 'playstation', 'плэйстейшн': 'playstation', 'пс 5': 'ps5', 'пс5': 'ps5', 'пс 4': 'ps4', 'пс4': 'ps4',
  'эпл вотч': 'apple watch', 'апл вотч': 'apple watch', 'вотч': 'watch', 'воч': 'watch',
  'эирподс': 'airpods', 'эрподс': 'airpods', 'аирподс': 'airpods', 'аирпод': 'airpods', 'эрпод': 'airpods', 'аэрподс': 'airpods',
  'макбук': 'macbook', 'макбук эйр': 'macbook air', 'макбук про': 'macbook pro', 'мак': 'mac', 'имак': 'imac', 'маки': 'mac',
  'айпад': 'ipad', 'аипад': 'ipad', 'ипад': 'ipad',
  'дайсон': 'dyson', 'дисон': 'dyson',
  'маршал': 'marshall', 'маршалл': 'marshall', 'сони': 'sony', 'бозе': 'bose', 'джейбиэл': 'jbl', 'джибиэл': 'jbl',
  'яндекс': 'yandex', 'станция': 'station', 'алиса': 'alisa',
  'кэнон': 'canon', 'канон': 'canon', 'никон': 'nikon', 'фуджи': 'fujifilm', 'фуджифилм': 'fujifilm', 'инстакс': 'instax', 'гопро': 'gopro', 'гоупро': 'gopro',
  'сяоми': 'xiaomi', 'ксиаоми': 'xiaomi', 'редми': 'redmi', 'поко': 'poco', 'хонор': 'honor', 'реалми': 'realme', 'гугл': 'google',
  'адаптер': 'adapter', 'зарядка': 'charger', 'зарядник': 'charger', 'питание': 'power', 'беспроводной': 'wireless', 'метка': 'tag', 'эйртаг': 'airtag', 'аиртаг': 'airtag',
  'стилус': 'pencil', 'карандаш': 'pencil', 'чехол': 'case', 'клавиатура': 'keyboard', 'мышь': 'mouse',
  'смартфон': 'smartphone', 'телефон': 'phone', 'планшет': 'tablet', 'ноутбук': 'laptop', 'наушники': 'headphones', 'колонка': 'speaker',
}

const NUMBERS = {
  'одиннадцать': '11', 'двенадцать': '12', 'тринадцать': '13', 'четырнадцать': '14', 'пятнадцать': '15',
  'шестнадцать': '16', 'семнадцать': '17', 'восемнадцать': '18', 'девятнадцать': '19', 'двадцать': '20', 'десять': '10',
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const WORDS = { ...DICT, ...NUMBERS }
// longest phrases first, so "про макс" wins over "про"; Cyrillic word boundaries; light tolerance for endings
const RULES = Object.keys(WORDS)
  .sort((a, b) => b.length - a.length)
  // no lookbehind (?<!…): Safari < 16.4 throws a SyntaxError on it and the whole page chunk fails to load
  .map((k) => [new RegExp(`(^|[^а-яёa-z0-9])${esc(k)}${k.length >= 5 ? '[а-яё]{0,2}' : ''}(?![а-яёa-z0-9])`, 'g'), WORDS[k]])

export function translateQuery(query = '') {
  let t = String(query).toLowerCase().replace(/ё/g, 'е').trim()
  for (const [re, to] of RULES) t = t.replace(re, (_, pre) => pre + to)
  return t.replace(/\s+/g, ' ').trim()
}

// what to match against: the typed text and its Latin form
export const queryVariants = (query = '') => {
  const raw = String(query).toLowerCase().trim()
  if (!raw) return []
  const tr = translateQuery(raw)
  return tr && tr !== raw ? [raw, tr] : [raw]
}

// every word of the query must be found in the text — either as typed or in its Latin form
// ("наушники sony", "iphone 18 про макс" and "айфон 18 pro max" all work)
export function matchesQuery(haystack = '', query = '') {
  const h = String(haystack).toLowerCase().replace(/ё/g, 'е')
  const raw = String(query).toLowerCase().replace(/ё/g, 'е').trim()
  if (!raw) return true
  if (queryVariants(raw).some((v) => h.includes(v))) return true
  // generic category words ("наушники", "телефон") only narrow the search when they are the whole query
  const GENERIC = /^(смартфон|телефон|планшет|ноутбук|наушники|колонка|аксессуар\w*|smartphone|phone|tablet|laptop|headphones|speaker)$/
  const strip = (list) => { const rest = list.filter((w) => !GENERIC.test(w)); return rest.length ? rest : list }
  const words = strip(raw.split(' ').filter(Boolean))
  const phrase = strip(translateQuery(raw).split(' ').filter(Boolean))
  const ok = (w) => h.includes(w) || h.includes(translateQuery(w))
  return words.every(ok) || phrase.every((w) => h.includes(w))
}
