"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCartStore } from "@/store/cart-store"
import { SiteHeader } from "@/components/site-header"
import { Separator } from "@/components/ui/separator"

const CheckoutSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  address: z.string().min(5, "Address required"),
  city: z.string().min(2, "City required"),
  country: z.string().min(2, "Country required"),
  postalCode: z.string().min(3, "Postal code required"),
  cardNumber: z.string().min(12, "Card number too short").max(19),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Format MM/YY"),
  cvc: z.string().min(3).max(4),
})

type CheckoutFormValues = z.infer<typeof CheckoutSchema>

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const clear = useCartStore((s) => s.clear)
  const [submitting, setSubmitting] = useState(false)
  const tax = subtotal * 0.07
  const total = subtotal + tax

  useEffect(() => {
    if (items.length === 0) {
      // Redirect to home if cart empty
    }
  }, [items.length])

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(CheckoutSchema),
    defaultValues: {
      name: "",
      email: "",
      address: "",
      city: "",
      country: "",
      postalCode: "",
      cardNumber: "",
      expiry: "",
      cvc: "",
    },
  })

  async function onSubmit(values: CheckoutFormValues) {
    if (items.length === 0) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: values,
          items,
          totals: { subtotal, tax, total },
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Checkout failed")
      }
      clear()
      router.push("/orders")
    } catch (e) {
      alert((e as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="container mx-auto px-4 py-6 grid gap-6 md:grid-cols-[2fr_1fr]">
        <section>
          <h1 className="text-2xl font-semibold mb-4">Checkout</h1>
          <Card>
            <CardHeader>
              <CardTitle>Shipping & Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" {...form.register("name")} />
                    {form.formState.errors.name && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" {...form.register("email")} />
                    {form.formState.errors.email && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" {...form.register("address")} />
                  {form.formState.errors.address && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.address.message}</p>
                  )}
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" {...form.register("city")} />
                    {form.formState.errors.city && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.city.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" {...form.register("country")} />
                    {form.formState.errors.country && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.country.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input id="postalCode" {...form.register("postalCode")} />
                    {form.formState.errors.postalCode && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.postalCode.message}</p>
                    )}
                  </div>
                </div>
                <Separator />
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="cardNumber">Card Number</Label>
                    <Input id="cardNumber" inputMode="numeric" {...form.register("cardNumber")} />
                    {form.formState.errors.cardNumber && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.cardNumber.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="cvc">CVC</Label>
                    <Input id="cvc" inputMode="numeric" {...form.register("cvc")} />
                    {form.formState.errors.cvc && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.cvc.message}</p>
                    )}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry (MM/YY)</Label>
                    <Input id="expiry" placeholder="MM/YY" {...form.register("expiry")} />
                    {form.formState.errors.expiry && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.expiry.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button type="submit" disabled={submitting || items.length === 0}>
                    {submitting ? "Processing..." : "Place order"}
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/cart">Back to cart</Link>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>
        <aside>
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>Items</span>
                <span>{items.reduce((a, b) => a + b.quantity, 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (7%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <p className="text-xs text-muted-foreground">
                This is a checkout simulation. No real payments are processed.
              </p>
            </CardFooter>
          </Card>
        </aside>
      </main>
    </div>
  )
}
