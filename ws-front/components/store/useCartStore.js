// store/useCartStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create()(
  persist(
    (set, get) => ({
      products: [],

      toggleProduct: (product) => {
        const exists = get().products.find((p) => p.id === product.id);
        if (exists) {
          // agar mavjud bo'lsa o'chirish
          set({ products: get().products.filter((p) => p.id !== product.id) });
        } else {
          // agar mavjud bo'lmasa qo'shish
          set({ products: [...get().products, product] });
        }
      },

      updateCount: (id, count) => {
        set({
          products: get().products.map((p) =>
            p.id === id ? { ...p, count } : p
          ),
        });
      },

      clearCart: () => {
        set({ products: [] });
      },
    }),
    {
      name: "cart-storage",
      getStorage: () => localStorage,
    }
  )
);
