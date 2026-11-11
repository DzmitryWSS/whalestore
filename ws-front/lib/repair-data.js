// Repair price seed, ported from v2.html rpSeed().
// Prices are market guidelines for Saint Petersburg (placeholders until an admin "Ремонт" section exists).

function W(k, n, sym, time, base, pos, opt) {
  const w = { k, n, sym, time, base, pos: pos || null }
  if (opt) Object.assign(w, opt)
  return w
}

function build(models, works) {
  const prices = {}
  models.forEach((m) => {
    const row = {}
    works.forEach((w) => {
      const f = w.flat ? 1 : (w.half ? 1 + (m[1] - 1) * 0.5 : m[1])
      row[w.k] = w.base ? Math.round((w.base * f) / 100) * 100 : 0
    })
    prices[m[0]] = row
  })
  return {
    models: models.map((m) => m[0]),
    works: works.map((w) => {
      const c = {}
      for (const x in w) if (x !== 'base' && x !== 'flat' && x !== 'half') c[x] = w[x]
      return c
    }),
    prices,
  }
}

export function rpSeed() {
  const D = {}
  D.iphone = build([['iPhone 11', .65], ['iPhone 12', .8], ['iPhone 12 Pro', .9], ['iPhone 13', 1], ['iPhone 13 Pro', 1.25], ['iPhone 13 Pro Max', 1.4], ['iPhone 14', 1.05], ['iPhone 14 Pro', 1.4], ['iPhone 14 Pro Max', 1.55], ['iPhone 15', 1.2], ['iPhone 15 Pro', 1.6], ['iPhone 15 Pro Max', 1.75], ['iPhone 16', 1.35], ['iPhone 16 Pro', 1.8], ['iPhone 16 Pro Max', 1.95], ['iPhone 17', 1.5], ['iPhone Air', 1.7], ['iPhone 17 Pro', 2], ['iPhone 17 Pro Max', 2.2]], [
    W('screen', 'Экран', 'Трещины, полосы, не реагирует на касания', 'от 40 минут', 14000, { front: [50, 52] }, { q: 1 }),
    W('faceid', 'Face ID', 'Не распознаёт лицо, «Face ID недоступен»', 'от 1 дня', 9000, { front: [50, 7.5] }),
    W('speaker', 'Динамик и микрофон', 'Вас плохо слышно или вы плохо слышите собеседника', 'около 1 часа', 3000, { front: [30, 97] }, { half: 1 }),
    W('port', 'Разъём зарядки', 'Не заряжается, кабель болтается', 'около 1 часа', 4000, { front: [50, 97] }, { half: 1 }),
    W('battery', 'Аккумулятор', 'Быстро садится, выключается на холоде, ёмкость ниже 80%', '30–40 минут', 4500, { back: [50, 46] }, { half: 1 }),
    W('camglass', 'Стекло камеры', 'Трещина на стекле камеры, блики на фото', 'около 30 минут', 2500, { back: [20.5, 9.3] }, { flat: 1 }),
    W('camera', 'Камера', 'Не фокусируется, дрожит, чёрный экран в камере', 'около 1 часа', 7000, { back: [39.5, 14.3] }),
    W('back', 'Заднее стекло', 'Разбита задняя панель', 'от 2 часов', 5000, { back: [66, 76] }),
    W('water', 'Попала вода', 'Телефон упал в воду или был в сырости', 'от 1 дня', 1500, null, { flat: 1 }),
    W('power', 'Не включается', 'Не реагирует на зарядку и кнопки', 'после диагностики', 0, null),
  ])
  D.ipad = build([['iPad 9', .8], ['iPad 10', .9], ['iPad mini 6', 1], ['iPad mini (A17 Pro)', 1.15], ['iPad Air M1', 1.1], ['iPad Air M2', 1.3], ['iPad Pro 11 (M2)', 1.6], ['iPad Pro 11 (M4)', 2]], [
    W('screen', 'Экран и стекло', 'Разбито стекло, полосы, не работает сенсор', 'от 1 дня', 12000, { front: [50, 50] }, { q: 1 }),
    W('camera', 'Камера', 'Не фокусируется или не включается', 'около 2 часов', 5000, { front: [50, 4.5] }),
    W('battery', 'Аккумулятор', 'Быстро разряжается, не держит заряд', 'от 1 дня', 6000, { front: [50, 76] }, { half: 1 }),
    W('port', 'Разъём зарядки', 'Не заряжается', 'около 2 часов', 4500, { front: [50, 97] }, { half: 1 }),
    W('water', 'Попала вода', 'Был залит жидкостью', 'от 1 дня', 1500, null, { flat: 1 }),
    W('power', 'Не включается', 'Не реагирует на зарядку и кнопки', 'после диагностики', 0, null),
  ])
  D.mac = build([['MacBook Air 13 (M1)', 1], ['MacBook Air 13 (M2/M3)', 1.25], ['MacBook Air 15', 1.4], ['MacBook Pro 14', 1.7], ['MacBook Pro 16', 2]], [
    W('screen', 'Экран', 'Полосы, пятна, разбита матрица', 'от 1 дня', 22000, { front: [50, 32] }, { q: 1 }),
    W('keyboard', 'Клавиатура и трекпад', 'Западают клавиши, не работает трекпад', 'от 1 дня', 9000, { front: [50, 80] }),
    W('battery', 'Аккумулятор', '«Рекомендуется обслуживание», быстро садится', 'около 3 часов', 9000, { front: [22, 92] }, { half: 1 }),
    W('clean', 'Чистка и термопаста', 'Сильно греется и шумит', 'около 3 часов', 3500, { front: [80, 92] }, { flat: 1 }),
    W('water', 'Залитие', 'Пролили жидкость на клавиатуру', 'от 2 дней', 2500, null, { flat: 1 }),
    W('power', 'Не включается', 'Не реагирует на зарядку и кнопку', 'после диагностики', 0, null),
  ])
  D.watch = build([['Apple Watch SE', .8], ['Apple Watch Series 7–8', 1], ['Apple Watch Series 9–10', 1.2], ['Apple Watch Ultra', 1.6]], [
    W('screen', 'Стекло и дисплей', 'Разбито стекло, не работает сенсор', 'от 1 дня', 9000, { front: [48, 50] }, { q: 1 }),
    W('battery', 'Аккумулятор', 'Не доживает до вечера', 'около 3 часов', 4500, { front: [48, 72] }, { half: 1 }),
    W('crown', 'Колёсико и кнопка', 'Колёсико не крутится, кнопка залипает', 'от 1 дня', 4000, { front: [86, 40] }, { half: 1 }),
    W('power', 'Не включается', 'Не заряжается на зарядке', 'после диагностики', 0, null),
  ])
  D.airpods = build([['AirPods 3', .8], ['AirPods 4', .9], ['AirPods Pro 2', 1], ['AirPods Pro 3', 1.2], ['AirPods Max', 2]], [
    W('bud', 'Замена наушника', 'Потерян или не работает один наушник', 'в день обращения', 6000, { front: [30, 30] }),
    W('case', 'Замена кейса', 'Кейс не заряжает наушники или потерян', 'в день обращения', 6500, { front: [50, 72] }),
    W('battery', 'Аккумулятор', 'Быстро садятся', 'от 1 дня', 3500, { front: [72, 30] }, { half: 1 }),
    W('clean', 'Чистка сеток', 'Звук стал тише или глуше', 'около 30 минут', 1000, null, { flat: 1 }),
  ])
  return {
    set: { diag: 'Бесплатно, 15–20 минут', war: '90 дней', copyPct: 55, note: 'Цена ориентировочная: точную стоимость мастер назовёт после бесплатной диагностики и до начала ремонта.' },
    dev: D,
  }
}

export const RP_DEV = [['iphone', 'iPhone'], ['ipad', 'iPad'], ['mac', 'Mac'], ['watch', 'Watch'], ['airpods', 'AirPods']]
export const RP_AR = { iphone: '1 / 2', ipad: '3 / 4', mac: '40 / 26', watch: '20 / 26', airpods: '3 / 2' }

// Device line art (SVG strings), same drawings as v2.html rpArt()
export function rpArt(dev, side) {
  const ink = 'rgba(196,214,255,.85)', dim = 'rgba(196,214,255,.35)'
  if (dev === 'iphone' && side === 'back') return `<svg viewBox="0 0 200 400" aria-hidden="true"><rect x="10" y="5" width="180" height="390" rx="34" fill="none" stroke="${ink}" stroke-width="2"/><rect x="20" y="15" width="84" height="84" rx="22" fill="none" stroke="${ink}" stroke-width="1.6"/><circle cx="41" cy="37" r="14" fill="none" stroke="${ink}" stroke-width="1.6"/><circle cx="41" cy="77" r="14" fill="none" stroke="${ink}" stroke-width="1.6"/><circle cx="79" cy="57" r="14" fill="none" stroke="${ink}" stroke-width="1.6"/><circle cx="82" cy="27" r="4" fill="none" stroke="${dim}"/><rect x="40" y="150" width="120" height="110" rx="10" fill="none" stroke="${dim}" stroke-dasharray="4 4"/><text x="100" y="210" text-anchor="middle" font-size="11" fill="${dim}">аккумулятор</text></svg>`
  if (dev === 'iphone') return `<svg viewBox="0 0 200 400" aria-hidden="true"><rect x="10" y="5" width="180" height="390" rx="34" fill="none" stroke="${ink}" stroke-width="2"/><rect x="20" y="15" width="160" height="368" rx="26" fill="rgba(143,176,255,.06)" stroke="${dim}"/><rect x="78" y="25" width="44" height="13" rx="6.5" fill="none" stroke="${ink}" stroke-width="1.6"/><path d="M8 90v40M8 145v40M192 120v60" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><rect x="88" y="386" width="24" height="5" rx="2.5" fill="none" stroke="${ink}" stroke-width="1.4"/><path d="M50 388h2M56 388h2M62 388h2M68 388h2M130 388h2M136 388h2M142 388h2M148 388h2" stroke="${ink}" stroke-width="2" stroke-linecap="round"/></svg>`
  if (dev === 'ipad') return `<svg viewBox="0 0 300 400" aria-hidden="true"><rect x="10" y="5" width="280" height="390" rx="24" fill="none" stroke="${ink}" stroke-width="2"/><rect x="24" y="20" width="252" height="360" rx="10" fill="rgba(143,176,255,.06)" stroke="${dim}"/><circle cx="150" cy="12.5" r="3" fill="none" stroke="${ink}"/><rect x="138" y="389" width="24" height="4" rx="2" fill="none" stroke="${ink}"/><rect x="90" y="250" width="120" height="80" rx="8" fill="none" stroke="${dim}" stroke-dasharray="4 4"/></svg>`
  if (dev === 'mac') return `<svg viewBox="0 0 400 260" aria-hidden="true"><rect x="62" y="6" width="276" height="166" rx="10" fill="none" stroke="${ink}" stroke-width="2"/><rect x="72" y="16" width="256" height="146" rx="4" fill="rgba(143,176,255,.06)" stroke="${dim}"/><path d="M50 176H350L392 250H8Z" fill="none" stroke="${ink}" stroke-width="2"/><path d="M70 186H330M64 196H336M58 206H342" stroke="${dim}" stroke-dasharray="6 3"/><rect x="160" y="216" width="80" height="26" rx="4" fill="none" stroke="${dim}"/></svg>`
  if (dev === 'watch') return `<svg viewBox="0 0 200 260" aria-hidden="true"><rect x="58" y="4" width="84" height="56" rx="10" fill="none" stroke="${dim}"/><rect x="58" y="200" width="84" height="56" rx="10" fill="none" stroke="${dim}"/><rect x="34" y="52" width="132" height="156" rx="36" fill="none" stroke="${ink}" stroke-width="2"/><rect x="46" y="64" width="108" height="132" rx="26" fill="rgba(143,176,255,.06)" stroke="${dim}"/><rect x="166" y="92" width="12" height="28" rx="5" fill="none" stroke="${ink}" stroke-width="1.6"/><rect x="167" y="132" width="6" height="22" rx="3" fill="none" stroke="${ink}"/></svg>`
  return `<svg viewBox="0 0 300 200" aria-hidden="true"><rect x="95" y="100" width="110" height="92" rx="30" fill="none" stroke="${ink}" stroke-width="2"/><path d="M95 128H205" stroke="${dim}"/><circle cx="150" cy="160" r="3" fill="none" stroke="${ink}"/><ellipse cx="80" cy="45" rx="22" ry="20" fill="none" stroke="${ink}" stroke-width="2"/><path d="M90 62l8 50" stroke="${ink}" stroke-width="10" stroke-linecap="round" fill="none" opacity=".55"/><ellipse cx="220" cy="45" rx="22" ry="20" fill="none" stroke="${ink}" stroke-width="2"/><path d="M210 62l-8 50" stroke="${ink}" stroke-width="10" stroke-linecap="round" fill="none" opacity=".55"/></svg>`
}
