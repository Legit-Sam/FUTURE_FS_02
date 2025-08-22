import { getMemory, getProductsCollection } from "@/lib/db"

export async function listProducts() {
  const col = await getProductsCollection()
  if (!col) {
    // Memory fallback
    return getMemory().products
  }
  const items = await col.find({}).toArray()
  return items
}

export type ProductFilters = {
  search?: string
  minPrice?: number
  maxPrice?: number
  category?: string[]
  color?: string[]
}

export async function searchProducts(filters: ProductFilters) {
  const items = await listProducts()
  const { search, minPrice, maxPrice, category, color } = filters
  return items.filter((p: any) => {
    const matchesSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    const inPrice = (minPrice === undefined || p.price >= minPrice) && (maxPrice === undefined || p.price <= maxPrice)
    const inCategory = !category || category.length === 0 || category.includes(p.category)
    const inColor = !color || color.length === 0 || (p.color ? color.includes(p.color) : true)
    return matchesSearch && inPrice && inCategory && inColor
  })
}
