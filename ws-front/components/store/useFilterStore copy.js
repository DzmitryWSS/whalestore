import { create } from "zustand"

export const useFilterStore = create((set) => ({
   open: false,
   setOpen: (isOpen) => set({ open: isOpen }),
}))
