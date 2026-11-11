import { create } from "zustand"

export const useModelStrore = create((set) => ({
   id: 0,
   setId: (id) => set({ id }),
}))