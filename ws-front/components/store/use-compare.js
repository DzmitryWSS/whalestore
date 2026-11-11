import { create } from "zustand";
import { persist } from "zustand/middleware";

export const MAX_COMPARE = 4;

// One compare entry = one concrete variant (memory + color + SIM) of a product.
export const compareKey = (productId, variantId, simTypeId) =>
  `${productId}|${variantId ?? ""}|${simTypeId ?? ""}`;

// Compare list as in v2.html: up to 4 variants, stored as a light snapshot
// ({ key, id, slug, variantId, simTypeId, title, image }); the /compare page
// loads full specs by slug and picks the variant out of the product.
export const useCompareStore = create()(
  persist(
    (set, get) => ({
      items: [],

      // returns false when the list is full
      toggle: (entry) => {
        const items = get().items;
        if (items.some((p) => p.key === entry.key)) {
          set({ items: items.filter((p) => p.key !== entry.key) });
          return true;
        }
        if (items.length >= MAX_COMPARE) return false;
        set({ items: [...items, entry] });
        return true;
      },

      remove: (key) => set({ items: get().items.filter((p) => p.key !== key) }),

      clear: () => set({ items: [] }),
    }),
    {
      name: "compare-storage",
      version: 2, // v1 stored whole products; drop it
      migrate: () => ({ items: [] }),
    }
  )
);
