import { toast } from 'sonner'
import { useProductStore } from '@/components/store/use-product'
import { reachMetrikaGoal, trackAddToCart } from '@/components/helpers/metrika'

// add an accessory (API or static) to the cart with its first variant
// goal = 'upsell_add' (sheet after «В корзину») · 'bundle_buy' is sent once per kit by the bundle block, so it passes goal: null here
export const addAccessory = (a, { silent = true, goal = null } = {}) => {
  const v = a.variants?.[0]
  if (!v) return false
  useProductStore.getState().addProduct(a, v, v.color || null, v.simTypes?.[0] || null)
  trackAddToCart(a, v, v.color || null, v.simTypes?.[0] || null) // e-commerce «add» for accessories too
  if (goal) reachMetrikaGoal(goal, { product: String(a.slug || a.id || '') })
  if (!silent) toast.success('Товар добавлен в корзину')
  return true
}

// take an accessory out of the cart completely (all its units)
export const removeAccessory = (a) => {
  const v = a.variants?.[0]
  const { removeProduct } = useProductStore.getState()
  for (let i = 0; i < 99; i++) {
    if (!useProductStore.getState().selectedProducts.some(l => l.product?.id === a.id)) break
    removeProduct(a.id, v?.id ?? null)
  }
}

export const isPhoneProduct = (p) => (p?.category?.id ?? p?.categoryId) == 1
