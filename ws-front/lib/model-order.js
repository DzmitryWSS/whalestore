// Order of the model chips in the catalog: iPhone first (newest generation first, inside a generation Pro Max → Pro → Plus → regular → e),
// then Samsung, then everything else (alphabetically).

const brandRank = (name) => (/iphone/i.test(name) ? 0 : /samsung|galaxy/i.test(name) ? 1 : 2)

// Samsung families: S (flagships) → Z (foldables) → A (mid-range)
const family = (name) => {
  const m = String(name).match(/galaxy\s+(s|z|a)\s*(?:fold|flip|\d)/i)
  return m ? { s: 0, z: 1, a: 2 }[m[1].toLowerCase()] : 3
}

const generation = (name) => parseInt(String(name).match(/\d+/)?.[0], 10) || 0 // the first number: «A37 5G» is 37, not 375

const tier = (name) => {
  const n = String(name).toLowerCase()
  if (/pro\s*max|ultra/.test(n)) return 0
  if (/\bpro\b/.test(n)) return 1
  if (/plus|\+/.test(n)) return 2
  if (/\bair\b/.test(n)) return 3
  if (/\b\d+e\b|\bfe\b|\be\b/.test(n)) return 5
  if (/edge/.test(n)) return 3
  return 4
}

/** sort comparator for model names */
export const compareModels = (a, b) =>
  brandRank(a) - brandRank(b)
  || family(a) - family(b)
  || generation(b) - generation(a)
  || tier(a) - tier(b)
  || String(a).localeCompare(String(b), 'ru')
