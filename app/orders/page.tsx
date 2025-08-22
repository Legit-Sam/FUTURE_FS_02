"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { Separator } from "@/components/ui/separator"

type Order = {
  _id: string
  userId?: string | null
  createdAt: string
  items: { id: string; title: string; price: number; quantity: number; image?: string }[]
  totals: { subtotal: number; tax: number; total: number }
  customer: { name: string; email: string; address: string; city: string; country: string; postalCode: string }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function fetchOrders() {
      setLoading(true)
      try {
        const res = await fetch("/api/orders", { cache: "no-store" })
        if (res.status === 401) {
          setError("Please log in to view your orders.")
          setOrders(null)
          return
        }
        const data = await res.json()
        if (!active) return
        setOrders(data.orders || [])
      } catch (e) {
        setError("Failed to load orders.")
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchOrders()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="container mx-auto px-4 py-6 space-y-4">
        <h1 className="text-2xl font-semibold">Your Orders</h1>

        {loading && <div className="h-24 rounded-md bg-muted animate-pulse" />}

        {!loading && error && (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground">{error}</p>
              <div className="mt-4 flex gap-2">
                <Button asChild>
                  <Link href="/">Shop products</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {!loading && !error && orders && orders.length === 0 && (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground">No orders yet.</p>
              <Button asChild className="mt-4">
                <Link href="/">Continue shopping</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!loading &&
          orders &&
          orders.map((o) => (
            <Card key={o._id}>
              <CardHeader>
                <CardTitle className="text-base">
                  Order #{o._id.slice(-6)} • {new Date(o.createdAt).toLocaleString()}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {o.items.map((it) => (
                  <div key={it.id} className="flex justify-between text-sm">
                    <div>
                      {it.title} x {it.quantity}
                    </div>
                    <div>${(it.price * it.quantity).toFixed(2)}</div>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${o.totals.total.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
      </main>
    </div>
  )
}
