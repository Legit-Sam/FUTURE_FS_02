"use client"

import Link from "next/link"
import { ShoppingCart, UserRound } from "lucide-react"
import { useCartStore } from "@/store/cart-store"
import { useAuthStore } from "@/store/auth-store"
import { useEffect } from "react"

export function SiteHeader() {
  const count = useCartStore((s) => s.totalQuantity())
  const me = useAuthStore((s) => s.me)
  const setMe = useAuthStore((s) => s.setMe)

  useEffect(() => {
    // Hydrate auth state from server cookie by hitting /api/auth/me
    ;(async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          setMe(data.user || null)
        } else {
          setMe(null)
        }
      } catch (e) {
        setMe(null)
      }
    })()
  }, [setMe])

  return (
    <header className="border-b sticky top-0 bg-background/80 backdrop-blur z-30">
      <div className="container mx-auto px-4 h-14 flex items-center gap-4">
        <Link href="/" className="font-semibold">
          MiniCommerce
        </Link>
        <nav className="hidden md:flex items-center gap-4 text-sm">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            Products
          </Link>
          <Link href="/orders" className="text-muted-foreground hover:text-foreground">
            Orders
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/cart" className="relative inline-flex items-center gap-2 text-sm">
            <ShoppingCart className="h-5 w-5" />
            <span className="sr-only">Cart</span>
            {count > 0 && <span className="text-xs text-muted-foreground">({count})</span>}
          </Link>
          <Link href="/orders" className="inline-flex items-center gap-2 text-sm">
            <UserRound className="h-5 w-5" />
            <span className="sr-only">Account</span>
            <span className="hidden sm:inline">{me ? me.name || me.email : "Guest"}</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
