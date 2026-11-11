import { toast } from 'sonner'
import { useProductStore } from '@/components/store/use-product'

// add an accessory (API or static) to the cart with its first variant
export const addAccessory = (a, { silent = true } = {}) => {
  const v = a.variants?.[0]
  if (!v) return false
  useProductStore.getState().addProduct(a, v, v.color || null, v.simTypes?.[0] || null)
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
