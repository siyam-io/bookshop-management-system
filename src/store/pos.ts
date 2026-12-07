"use client";

import { create } from "zustand";

export interface PosLineItem {
  bookId: string;
  title: string;
  isbn: string;
  author: string;
  price: number;
  maxStock: number;
  quantity: number;
}

interface PosState {
  items: PosLineItem[];
  discount: number;
  applyTax: boolean;
  paymentMethod: "CASH" | "CARD" | "MOBILE_BANKING";
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  notes: string;
  addItem: (item: Omit<PosLineItem, "quantity">) => void;
  updateQty: (bookId: string, quantity: number) => void;
  removeItem: (bookId: string) => void;
  setDiscount: (discount: number) => void;
  setApplyTax: (apply: boolean) => void;
  setPaymentMethod: (method: "CASH" | "CARD" | "MOBILE_BANKING") => void;
  setCustomer: (customer: { id: string | null; name: string; phone?: string }) => void;
  setNotes: (notes: string) => void;
  reset: () => void;
}

export const usePosStore = create<PosState>((set) => ({
  items: [],
  discount: 0,
  applyTax: true,
  paymentMethod: "CASH",
  customerId: null,
  customerName: "Walk-in Customer",
  customerPhone: "",
  notes: "",
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.bookId === item.bookId);
      if (existing) {
        if (existing.quantity >= item.maxStock) return state;
        return {
          items: state.items.map((i) =>
            i.bookId === item.bookId ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      if (item.maxStock <= 0) return state;
      return { items: [...state.items, { ...item, quantity: 1 }] };
    }),
  updateQty: (bookId, quantity) =>
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.bookId !== bookId) };
      }
      return {
        items: state.items.map((i) =>
          i.bookId === bookId ? { ...i, quantity: Math.min(i.maxStock, quantity) } : i
        ),
      };
    }),
  removeItem: (bookId) =>
    set((state) => ({ items: state.items.filter((i) => i.bookId !== bookId) })),
  setDiscount: (discount) => set({ discount: Math.max(0, discount) }),
  setApplyTax: (applyTax) => set({ applyTax }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setCustomer: ({ id, name, phone }) =>
    set({ customerId: id, customerName: name, customerPhone: phone ?? "" }),
  setNotes: (notes) => set({ notes }),
  reset: () =>
    set({
      items: [],
      discount: 0,
      applyTax: true,
      paymentMethod: "CASH",
      customerId: null,
      customerName: "Walk-in Customer",
      customerPhone: "",
      notes: "",
    }),
}));
