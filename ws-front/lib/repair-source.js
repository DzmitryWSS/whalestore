// Repair prices on /repair come from the admin («Ремонт»): the public `repair` setting holds every device (iPhone, iPad, Mac, Watch, AirPods)
// with its works, models and a price for every model × work. The built-in table (lib/repair-data.js) is only a fallback for the moment the
// setting cannot be read or is not complete.
export const DEVICES = ['iphone', 'ipad', 'mac', 'watch', 'airpods']

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x)

/** true when the setting can drive the whole page: all five devices with works, models and a price table, plus the common texts */
export const isCompleteRepair = (data) => {
  if (!isObj(data) || !isObj(data.dev) || !isObj(data.set)) return false
  if (!(Number(data.set.copyPct) > 0)) return false
  if (typeof data.set.war !== 'string' || typeof data.set.diag !== 'string') return false
  return DEVICES.every((k) => {
    const d = data.dev[k]
    return isObj(d) && Array.isArray(d.works) && d.works.length > 0 && d.works.every((w) => w && w.k && w.n)
      && Array.isArray(d.models) && d.models.length > 0 && isObj(d.prices)
      && d.models.every((m) => isObj(d.prices[m]))
  })
}

/** @returns {{ data: object, source: 'admin' | 'fallback' }} */
export const pickRepair = (setting, fallback) => (isCompleteRepair(setting) ? { data: { ...setting, set: { note: '', ...setting.set } }, source: 'admin' } : { data: fallback, source: 'fallback' })
