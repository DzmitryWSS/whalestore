import { create } from "zustand"

export const useHelp = create((set) => ({
   open: false,
   setOpen: (isOpen) => set({ open: isOpen }),
}))