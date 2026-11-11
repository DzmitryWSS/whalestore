import { create } from "zustand";

// "С этим телефоном берут" sheet shown after a phone is added to the cart (v2.html upsellSheet)
export const useUpsellStore = create((set) => ({
  open: false,
  line: null, // { product, variant, color, sim }
  show: (line) => set({ open: true, line }),
  close: () => set({ open: false }),
}));
