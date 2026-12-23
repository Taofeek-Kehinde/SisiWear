// src/store/cartStore.ts

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { CART_STORAGE_KEY } from "@/lib/constants";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  isHydrated: boolean;

  setHydrated: (value: boolean) => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isHydrated: false,

      setHydrated: (value) => set({ isHydrated: value }),

      addItem: (item, qty = 1) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.variant_id === item.variant_id
          );

          if (existing) {
            const nextQty = Math.min(
              existing.qty + qty,
              item.stock > 0 ? item.stock : existing.qty
            );
            return {
              items: state.items.map((i) =>
                i.variant_id === item.variant_id
                  ? { ...i, qty: nextQty, stock: item.stock }
                  : i
              ),
            };
          }

          const safeQty =
            item.stock > 0 ? Math.min(qty, item.stock) : 0;

          if (safeQty <= 0) return state;

          return {
            items: [...state.items, { ...item, qty: safeQty }],
          };
        }),

      updateQty: (variantId, qty) =>
        set((state) => ({
          items: state.items
            .map((i) => {
              if (i.variant_id !== variantId) return i;
              const max = i.stock > 0 ? i.stock : 0;
              return { ...i, qty: Math.min(Math.max(qty, 0), max) };
            })
            .filter((i) => i.qty > 0),
        })),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variant_id !== variantId),
        })),

      clearCart: () => set({ items: [] }),

      getTotalItems: () =>
        get().items.reduce((sum, item) => sum + item.qty, 0),

      getSubtotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.price * item.qty,
          0
        ),
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);