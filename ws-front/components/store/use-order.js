import { create } from "zustand";

export const useOrder = create((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  deltype: "",
  setDeltype: (deltype) => set({ deltype }),
}));
