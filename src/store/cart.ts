"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQty: (bookId: string, quantity: number) => void;
  removeItem: (bookId: string) => void;
  clearCart: () => void;
  subtotal: () => number;
  totalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),
      toggleDrawer: () => set((s) => ({ isOpen: !s.isOpen })),
      addItem: (item, qty = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.bookId === item.bookId);
          if (existing) {
            const nextQty = Math.min(item.maxStock || 999, existing.quantity + qty);
            return {
              items: state.items.map((i) =>
                i.bookId === item.bookId ? { ...i, quantity: nextQty, maxStock: item.maxStock } : i
              ),
              isOpen: true,
            };
          }
          return {
            items: [...state.items, { ...item, quantity: Math.min(item.maxStock || 999, qty) }],
            isOpen: true,
          };
        });
      },
      updateQty: (bookId, quantity) => {
        if (quantity <= 0) {
          set((state) => ({ items: state.items.filter((i) => i.bookId !== bookId) }));
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.bookId === bookId
              ? { ...i, quantity: Math.min(i.maxStock || 999, quantity) }
              : i
          ),
        }));
      },
      removeItem: (bookId) =>
        set((state) => ({ items: state.items.filter((i) => i.bookId !== bookId) })),
      clearCart: () => set({ items: [] }),
      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: "folio-cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
