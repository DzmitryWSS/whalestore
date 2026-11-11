import { create } from "zustand";

export const useBt = create((set) => ({
    isBt: false,
    setIsBt: (value) => set({ isBt: value })
}))