import { create } from "zustand";
import { persist } from "zustand/middleware";
import { compareKey } from "./use-compare";

// Favorites are per variant (memory + color + SIM), like the compare list.
// Entry: { key, id, slug, variantId, simTypeId }; /favorites loads fresh data by slug.
export const favKey = compareKey;

// One-time import of the old whole-product favorites ("cart-storage"):
// each product becomes its cheapest available variant.
function legacyEntries() {
  try {
    const old = JSON.parse(localStorage.getItem("cart-storage") || "{}")?.state?.products || [];
    return old.map((p) => {
      let best = null;
      for (const v of p.variants || []) {
        if (v.isAvailable === false) continue;
        let sim = null, price = null;
        for (const s of v.simTypes || []) {
          const n = Number(s.price);
          if (n > 0 && (price === null || n < price)) { price = n; sim = s; }
        }
        if (price === null) price = Number(v.price) || 0;
        if (price > 0 && (!best || price < best.price)) best = { v, sim, price };
      }
      const v = best?.v || p.variants?.[0] || null;
      const sim = best?.sim || null;
      return {
        key: favKey(p.id, v?.id, sim?.simTypeId),
        id: p.id,
        slug: String(p.slug || "").split("?")[0],
        variantId: v?.id || null,
        simTypeId: sim?.simTypeId || null,
      };
    }).filter((e) => e.slug);
  } catch {
    return [];
  }
}

export const useFavoritesStore = create()(
  persist(
    (set, get) => ({
      items: [],

      // returns true when the entry was added
      toggle: (entry) => {
        const items = get().items;
        if (items.some((p) => p.key === entry.key)) {
          set({ items: items.filter((p) => p.key !== entry.key) });
          return false;
        }
        set({ items: [...items, entry] });
        return true;
      },
    }),
    {
      name: "favorites-storage",
      merge: (persisted, current) =>
        persisted?.items ? { ...current, ...persisted } : { ...current, items: legacyEntries() },
    }
  )
);
