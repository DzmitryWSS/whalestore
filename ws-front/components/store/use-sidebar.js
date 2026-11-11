import { create } from "zustand"

export const useSidebar = create((set) => ({
   open: false,
   setOpen: (isOpen) => set({ open: isOpen }),
}))