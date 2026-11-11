// Rang nomi -> hex (admin jadvalida namuna ko'rsatish uchun). Topilmasa null qaytaradi.
const MAP = {
  black: "#1d1d1f", "space black": "#2e2e30", graphite: "#4a4a4c", gray: "#8e8e93", grey: "#8e8e93", "space gray": "#5c5c5f", "space grey": "#5c5c5f",
  silver: "#e3e4e6", white: "#f5f5f7", starlight: "#f0e9de", titanium: "#a8a39d", "natural titanium": "#b4aea5", "desert titanium": "#c3a68a",
  blue: "#8ab4e8", "sierra blue": "#a7c1d9", "pacific blue": "#2d5876", "deep blue": "#35527a", navy: "#1f2a44", midnight: "#232a35", "sky blue": "#a9d6f5", teal: "#3a8b88",
  red: "#d6262f", burgundy: "#7b1e2c", "product red": "#bf0013", pink: "#f4b5c4", rose: "#f1c6c0", "rose gold": "#e8c4b5", purple: "#9b8bc7", "deep purple": "#4f3d68", lavender: "#c7b8e0",
  green: "#4f7a5a", "alpine green": "#506a54", "midnight green": "#4c5d52", sage: "#a8b5a0", mint: "#b8e0cf", yellow: "#f6e27a", gold: "#e3c88b", orange: "#e8793a", "cosmic orange": "#d9642b", coral: "#f0735f", beige: "#d8c8b0", brown: "#6b4f3a", bronze: "#9c7a54",
  "черный": "#1d1d1f", "чёрный": "#1d1d1f", "серый": "#8e8e93", "серебристый": "#e3e4e6", "белый": "#f5f5f7", "синий": "#3b6fc2", "голубой": "#a9d6f5", "красный": "#d6262f", "бордовый": "#7b1e2c",
  "розовый": "#f4b5c4", "фиолетовый": "#7a62b0", "зеленый": "#4f7a5a", "зелёный": "#4f7a5a", "золотой": "#e3c88b", "желтый": "#f6e27a", "жёлтый": "#f6e27a", "оранжевый": "#e8793a", "титановый": "#a8a39d",
}

export function colorHex(name) {
  const k = String(name || "").trim().toLowerCase()
  if (!k) return null
  if (MAP[k]) return MAP[k]
  const hit = Object.keys(MAP).filter(m => k.includes(m)).sort((a, b) => b.length - a.length)[0]
  return hit ? MAP[hit] : null
}
