import { create } from "zustand";

// "Привезём под заказ" sheet (v2.html soSheet): opened from out-of-stock cards, the product page, menus
export const useSpecialOrder = create((set) => ({
  open: false,
  what: "",
  price: 0,
  show: (what = "", price = 0) => set({ open: true, what, price }),
  close: () => set({ open: false }),
}));
