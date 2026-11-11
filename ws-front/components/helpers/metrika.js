// Yandex Metrika helpers (counter 106495983). The counter is mounted only after the visitor accepted cookies (metrika-gate.jsx),
// so every call is a no-op until then: window.ym does not exist.
export const METRIKA_ID = 106495983

// Helper for safely triggering Yandex Metrika goals only on real successful actions
export const reachMetrikaGoal = (goalName, params = {}) => {
  if (typeof window !== "undefined" && typeof window.ym === "function") {
    try {
      window.ym(METRIKA_ID, "reachGoal", goalName, params);
      if (process.env.NODE_ENV !== "production") {
        console.log(`[YandexMetrika] reachGoal: "${goalName}"`, params);
      }
    } catch (err) {
      console.warn(`[YandexMetrika] Failed to reach goal "${goalName}":`, err);
    }
  }
};

// Goals of the «Заявка или заказ» composite goal (JavaScript-event goals in Metrika use exactly these ids):
// order_created · add_to_cart · phone_click · messenger_click · form_lead · tradein_lead
export const reachGoal = reachMetrikaGoal

// ---------- e-commerce (dataLayer, counter option ecommerce: "dataLayer") ----------
const pushEcom = (action, payload) => {
  if (typeof window === "undefined") return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ ecommerce: { currencyCode: "RUB", [action]: payload } })
}

export const ecom = {
  detail: (product) => pushEcom("detail", { products: [product] }),
  add: (product) => pushEcom("add", { products: [product] }),
  remove: (product) => pushEcom("remove", { products: [product] }),
  purchase: (orderId, products) => pushEcom("purchase", { actionField: { id: String(orderId) }, products }),
}

// a cart line / product of the site → e-commerce product ({ id, name, price, brand, category, variant, quantity })
export const ecomProduct = (product, variant = null, color = null, simtype = null, quantity = 1) => {
  const v = variant || product?.variants?.[0]
  const price = Number(simtype?.price ?? v?.price ?? product?.price ?? 0) || 0
  const label = [v?.memory?.name, (color || v?.color)?.name, simtype?.simType?.name].map(x => String(x || "").trim()).filter(Boolean).join(" / ")
  return {
    id: String(product?.slug || product?.id || "").split("?")[0],
    name: String(product?.title || "").trim(),
    price,
    ...(product?.brand?.name ? { brand: product.brand.name } : {}),
    ...(product?.category?.name ? { category: product.category.name } : {}),
    ...(label ? { variant: label } : {}),
    quantity,
  }
}

export const ecomLine = (line) => ecomProduct(line?.product, line?.selectedVariant, line?.selectedColor, line?.selectedSimtype, line?.count || 1)

// «В корзину»: goal + e-commerce
export const trackAddToCart = (product, variant, color, simtype) => {
  try {
    reachMetrikaGoal("add_to_cart", { product: String(product?.slug || product?.id || "").split("?")[0] })
    ecom.add(ecomProduct(product, variant, color, simtype, 1))
  } catch { /* analytics must never break the cart */ }
}
