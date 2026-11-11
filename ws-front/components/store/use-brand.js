import { create } from "zustand"

export const useBrandStrore = create((set) => ({
   id: 0,
   setId: (id) => set({ id }),
}))