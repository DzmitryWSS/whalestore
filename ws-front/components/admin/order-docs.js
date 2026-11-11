// Printable order documents (contract, act, receipt) — ported from v2/admin.html
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))
const rub = (n) => `${Number(n || 0).toLocaleString("ru-RU")} ₽`
const total = (o) => o.lines.reduce((a, l) => a + (+l.price || 0) * (+l.qty || 1), 0)

export const DOC_CSS = "body{font-family:Arial,sans-serif;font-size:13px;line-height:1.5;color:#111;max-width:760px;margin:24px auto;padding:0 16px}h1{font-size:18px;margin:0 0 4px}h2{font-size:14px;margin:14px 0 4px}.d-sub{color:#555;margin:0 0 12px}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid #999;padding:5px 7px;text-align:left;font-size:12px}.d-tot{text-align:right}.d-sign{display:flex;justify-content:space-between;gap:24px;margin-top:36px}@media print{.noprint{display:none}}"
export const DOC_TITLES = { contract: "Договор предоплаты", act: "Акт приёма-передачи", check: "Товарный чек" }

export function buildDoc(kind, o, legal = {}, so = {}) {
  const S = legal.seller || {}
  const pre = so.prepay || 2000
  const days = so.days || "3–4 дня"
  const tot = total(o)
  const head = (t) => `<h1>${t}</h1><p class="d-sub">№ ${esc(o.n)} от ${new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })} · г. Санкт-Петербург</p>`
  const seller = `${esc(S.n)}, ИНН ${esc(S.inn)}, ОГРНИП ${esc(S.ogrn)}, ${esc(S.addr)}, тел. ${esc(S.tel)}`
  const table = (imei) => `<table><thead><tr><th>№</th><th>Товар</th>${imei ? "<th>IMEI / серийный</th>" : ""}<th>Кол-во</th><th>Цена, ₽</th><th>Сумма, ₽</th></tr></thead><tbody>${o.lines.map((l, j) => `<tr><td>${j + 1}</td><td>${esc(l.name)}</td>${imei ? `<td>${esc(l.imei || "………………")}</td>` : ""}<td>${l.qty || 1}</td><td>${rub(l.price).replace(" ₽", "")}</td><td>${rub((l.price || 0) * (l.qty || 1)).replace(" ₽", "")}</td></tr>`).join("")}</tbody></table><p class="d-tot">Итого: <b>${rub(tot)}</b></p>`
  const signs = `<div class="d-sign"><div>Продавец ________________ / ${esc(S.short)} /</div><div>Покупатель ________________ /</div></div>`

  if (kind === "contract") {
    return head("Договор купли-продажи с предварительной оплатой (товар под заказ)") +
      `<p><b>Продавец:</b> ${seller}. <b>Покупатель:</b> ${esc(o.name)}, тел. ${esc(o.phone)}.</p>` +
      `<h2>1. Предмет</h2><p>Продавец передаёт Покупателю товар, которого нет в наличии на дату договора, а Покупатель вносит предоплату и принимает товар:</p>${table(false)}` +
      `<h2>2. Цена и оплата</h2><p>Цена фиксируется на дату договора и не меняется в одностороннем порядке. Предоплата <b>${rub(pre)}</b> вносится в день договора, засчитывается в цену и не является задатком. Остаток при получении: <b>${rub(Math.max(0, tot - pre))}</b>. На каждый платёж выдаётся кассовый чек.</p>` +
      `<h2>3. Срок</h2><p>Продавец обеспечивает наличие товара в течение ${esc(days)} со дня предоплаты и уведомляет Покупателя по телефону или в мессенджере. Покупатель принимает товар в течение 7 дней после уведомления.</p>` +
      `<h2>4. Отказ и возврат</h2><p>Покупатель вправе отказаться от товара до его передачи; предоплата возвращается полностью в течение 10 дней. При нарушении срока Продавец уплачивает неустойку 0,5% суммы предоплаты за каждый день (ст. 23.1 Закона «О защите прав потребителей»).</p>` +
      `<h2>5. Прочее</h2><p>Отношения сторон регулируются ГК РФ и Законом «О защите прав потребителей».</p>` + signs
  }
  if (kind === "act") {
    return head("Акт приёма-передачи товара") + `<p>Продавец ${seller} передал, а Покупатель ${esc(o.name)}, тел. ${esc(o.phone)}, принял товар:</p>${table(true)}` +
      "<p>Товар осмотрен и проверен в присутствии Покупателя. Претензий к внешнему виду, комплектности и работоспособности Покупатель не имеет. Это не лишает Покупателя прав при обнаружении недостатков в период гарантии. Расчёт произведён полностью.</p>" + signs
  }
  return head("Товарный чек") + `<p>Продавец: ${seller}</p>${table(true)}<p>Способ оплаты: ${esc(o.pay)}. Гарантия: на устройства — 1 год, на аксессуары — 1 месяц, если иное не указано в карточке товара.</p>` + signs
}

export function printDoc(kind, o, legal, so) {
  const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><title>${esc(o.n)} · ${DOC_TITLES[kind]}</title><style>${DOC_CSS}</style><body><div class="noprint" style="text-align:right;margin-bottom:12px"><button onclick="window.print()">Печать</button></div>${buildDoc(kind, o, legal, so)}</body></html>`
  const w = window.open("", "_blank")
  if (!w) return false
  w.document.write(html); w.document.close()
  return true
}
