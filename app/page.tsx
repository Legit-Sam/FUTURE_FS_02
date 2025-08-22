"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Search, ShoppingCart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { useCartStore } from "@/store/cart-store"
import { SiteHeader } from "@/components/site-header"

type Product = {
  _id: string
  title: string
  description: string
  price: number
  image: string
  category: string
  rating: number
  stock: number
  color?: string
  brand?: string
}

const categories = ["Electronics", "Apparel", "Home", "Books"]
const colors = ["black", "red", "blue", "white"]
const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Rating: High to Low" },
]

export default function ProductsPage() {
  const addItem = useCartStore((s) => s.addItem)
  const cartCount = useCartStore((s) => s.totalQuantity())
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedColors, setSelectedColors] = useState<string[]>([])
  const [price, setPrice] = useState<number[]>([0, 1000])
  const [sort, setSort] = useState<string>("featured")

  useEffect(() => {
    let active = true
    async function fetchProducts() {
      setLoading(true)
      try {
        // Fetch all products. We do client-side filtering for simplicity and responsiveness.
        // This page is a Client Component to give SPA-like interactivity [^2].
        const res = await fetch("/api/products")
        const data = await res.json()
        if (!active) return
        setProducts(data.products || [])
      } catch (e) {
        console.error(e)
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchProducts()
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const matchesQuery =
        !query ||
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase())
      const inCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category)
      const inColor = selectedColors.length === 0 || (p.color ? selectedColors.includes(p.color) : false)
      const inPrice = p.price >= price[0] && p.price <= price[1]
      return matchesQuery && inCategory && inColor && inPrice
    })
    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price)
        break
      case "rating-desc":
        list = [...list].sort((a, b) => b.rating - a.rating)
        break
      default:
        break
    }
    return list
  }, [products, query, selectedCategories, selectedColors, price, sort])

  function toggleCat(cat: string) {
    setSelectedCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]))
  }
  function toggleColor(c: string) {
    setSelectedColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="container mx-auto px-4 py-6 grid gap-6 md:grid-cols-[260px_1fr]">
        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Search</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  aria-label="Search products"
                  className="pl-8"
                  placeholder="Search products..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {categories.map((c) => (
                <Label key={c} className="flex items-center gap-2 font-normal">
                  <Checkbox checked={selectedCategories.includes(c)} onCheckedChange={() => toggleCat(c)} />
                  {c}
                </Label>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Color</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {colors.map((c) => (
                <Label key={c} className="flex items-center gap-2 font-normal capitalize">
                  <Checkbox checked={selectedColors.includes(c)} onCheckedChange={() => toggleColor(c)} />
                  {c}
                </Label>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Price</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Slider
                value={price}
                onValueChange={(v) => setPrice([v[0], v[1]])}
                min={0}
                max={1000}
                step={10}
                className="w-full"
                aria-label="Filter by price"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>${price[0]}</span>
                <span>${price[1]}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Sort</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
          <div className="hidden md:block">
            <Link href="/cart" className="inline-flex items-center gap-2 text-sm underline">
              <ShoppingCart className="h-4 w-4" />
              View Cart ({cartCount})
            </Link>
          </div>
        </aside>
        <section aria-live="polite" className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Products</h1>
            <Badge variant="secondary">{filtered.length} items</Badge>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-64 rounded-md bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((p) => (
                <li key={p._id}>
                  <Card className="h-full flex flex-col">
                    <div className="relative aspect-square">
                      <Image
                        src={p.image || "/placeholder.svg"}
                        alt={p.title}
                        fill
                        className="rounded-t-md object-cover"
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    </div>
                    <CardHeader className="p-4">
                      <CardTitle className="text-base leading-tight">{p.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-2">
                      <div className="text-sm text-muted-foreground line-clamp-2">{p.description}</div>
                      <div className="mt-2 font-semibold">${p.price.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">Rating: {p.rating.toFixed(1)} / 5</div>
                    </CardContent>
                    <CardFooter className="mt-auto p-4 pt-0">
                      <Button
                        className="w-full"
                        onClick={() =>
                          addItem({
                            id: p._id,
                            title: p.title,
                            price: p.price,
                            image: p.image,
                            quantity: 1,
                            stock: p.stock,
                          })
                        }
                      >
                        Add to cart
                      </Button>
                    </CardFooter>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}
