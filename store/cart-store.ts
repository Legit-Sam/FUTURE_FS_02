"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export type CartItem = {
  id: string
  title: string
  price: number
  image?: string
  quantity: number
  stock?: number
}

type CartState = {
  items: CartItem[]
  addItem: (item: CartItem) => void
  increment: (id: string) => void
  decrement: (id: string) => void
  remove: (id: string) => void
  clear: () => void
  subtotal: () => number
  totalQuantity: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const exists = get().items.find((i) => i.id === item.id)
        if (exists) {
          set({
            items: get().items.map((i) =>
              i.id === item.id ? { ...i, quantity: Math.min((i.quantity || 0) + item.quantity, i.stock ?? 99) } : i,
            ),
          })
        } else {
          set({ items: [...get().items, item] })
        }
      },
      increment: (id) =>
        set({
          items: get().items.map((i) =>
            i.id === id ? { ...i, quantity: Math.min(i.quantity + 1, i.stock ?? 99) } : i,
          ),
        }),
      decrement: (id) =>
        set({
          items: get()
            .items.map((i) => (i.id === id ? { ...i, quantity: Math.max(i.quantity - 1, 1) } : i))
            .filter((i) => i.quantity > 0),
        }),
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      totalQuantity: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: "mini-commerce-cart",
    },
  ),
)
