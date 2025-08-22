import { NextResponse } from "next/server"
import { searchProducts } from "@/lib/repositories/products"

// Route Handlers are the recommended way to create backend endpoints in the Next.js App Router [^3].
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") || undefined
  const minPrice = searchParams.get("minPrice")
  const maxPrice = searchParams.get("maxPrice")
  const category = searchParams.getAll("category")
  const color = searchParams.getAll("color")

  const products = await searchProducts({
    search,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    category: category.length ? category : undefined,
    color: color.length ? color : undefined,
  })

  return NextResponse.json({ products })
}
