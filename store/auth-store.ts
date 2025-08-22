"use client"

import { create } from "zustand"

type User = { _id: string; email: string; name?: string | null }

type AuthState = {
  me: User | null
  setMe: (u: User | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  me: null,
  setMe: (u) => set({ me: u }),
}))
