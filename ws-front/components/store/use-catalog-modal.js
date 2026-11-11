import { create } from "zustand"

export const useCatalogModal = create((set) => ({
   open: false,
   setOpen: (isOpen) => set({ open: isOpen }),
}))