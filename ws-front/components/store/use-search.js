import { create } from "zustand";

export const useSearch = create((set) => ({
   open: false,
   toggle: () => set((state) => ({ open: !state.open })),
   setOpen: (open) => set({ open: open }),
}));