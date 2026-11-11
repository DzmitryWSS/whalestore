import { create } from "zustand";
import { persist } from "zustand/middleware";

// The promo code the visitor applied in the cart: { code, discount } (discount in ₽ for the sum it was checked against).
// The cart and the checkout share it, so the code entered in the cart is still applied at the checkout.
export const usePromoStore = create()(
  persist(
    (set) => ({
      applied: null,
      setApplied: (applied) => set({ applied }),
      clear: () => set({ applied: null }),
    }),
    { name: "promo-storage" }
  )
);
