export const LST = [["NEW", "Новая"], ["IN_WORK", "В работе"], ["WAITING", "Ждём клиента"], ["DONE", "Успешно"], ["CANCELED", "Отказ"], ["SPAM", "Спам"]]
export const LST_NAME = Object.fromEntries(LST)
export const lcls = (s) => ({ NEW: "warn", IN_WORK: "acc", WAITING: "acc", DONE: "ok", CANCELED: "bad" }[s] || "mute")
export const LTYPE = {
  REPAIR: ["🔧", "Ремонт"], TRADE: ["🔄", "Трейд-ин"], SPECIAL: ["📦", "Под заказ"], QUICK: ["⚡", "Быстрая оценка"], QA: ["❓", "Вопрос о товаре"],
  HELP: ["📞", "Звонок"], PICKER: ["🎯", "Подбор"], CHAT: ["💬", "Чат"], OTHER: ["📩", "Другое"], ORDER: ["🛒", "Заказ"],
}
export const OST = ["Новый", "Подтверждён", "Собран", "В пути", "Выдан", "Отменён"]
export const PAY = ["Наличными", "QR-код (СБП)", "Картой", "Халвой 0-0-36", "Яндекс Сплит", "Долями"]
