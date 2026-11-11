import { create } from "zustand";
import { persist } from "zustand/middleware";

// Selected "Настроим устройство для вас" services, shared by /cart and /checkout.
export const useServicesStore = create()(
  persist(
    (set, get) => ({
      selected: {},

      toggle: (key) => {
        const next = { ...get().selected };
        if (next[key]) delete next[key];
        else next[key] = true;
        set({ selected: next });
      },

      remove: (key) => {
        const next = { ...get().selected };
        delete next[key];
        set({ selected: next });
      },

      clear: () => set({ selected: {} }),
    }),
    { name: "services-storage" }
  )
);
