import { create } from "zustand"

export const usePopap = create((set) => ({
   open: false,
   setOpen: (open) => set({ open: open }),
}))