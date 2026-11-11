import { create } from "zustand";

// "Все изменения сохранены" in the admin top bar + the signed-in staff member
export const useAdminUi = create((set) => ({
  state: "idle", // idle | saving | saved | error
  msg: "",
  me: null, // { name, role, sections }
  setSaving: () => set({ state: "saving", msg: "Сохраняем…" }),
  setSaved: (msg) => set({ state: "saved", msg: msg || "Сохранено" }),
  setError: (msg) => set({ state: "error", msg: msg || "Не удалось сохранить" }),
  setMe: (me) => set({ me }),
}));
