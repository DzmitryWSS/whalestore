// Product names as the shop writes them: brand words with their proper capitals, units in capitals, no stray spaces.
// The catalog holds whatever was typed in the admin («Iphone 16e», «Macbook Air 13», «67w USB-C Power Adapter »).
const WORDS = [
  [/\biphone\b/gi, 'iPhone'], [/\bipad\b/gi, 'iPad'], [/\bimac\b/gi, 'iMac'], [/\bmacbook\b/gi, 'MacBook'], [/\bairpods\b/gi, 'AirPods'],
  [/\bairtag\b/gi, 'AirTag'], [/\bipod\b/gi, 'iPod'], [/\bmagsafe\b/gi, 'MagSafe'], [/\bplaystation\b/gi, 'PlayStation'],
]
export const cleanTitle = (title) => {
  let t = String(title ?? '').replace(/\s+/g, ' ').trim()
  for (const [re, to] of WORDS) t = t.replace(re, to)
  return t.replace(/\b(\d{1,3})w\b/g, '$1W') // 67w → 67W (watts)
}
