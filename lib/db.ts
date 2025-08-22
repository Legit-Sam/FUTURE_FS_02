import { MongoClient, type Db, type Collection } from "mongodb"
import { products as seedProducts } from "@/data/products"

// Mongo client with caching for hot reloads / serverless reuse
let client: MongoClient | null = null
let db: Db | null = null

export async function getMongo(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI
  if (!uri) return null
  if (db) return db
  client = new MongoClient(uri)
  await client.connect()
  db = client.db(process.env.MONGODB_DB || "mini-commerce")
  return db
}

// In-memory fallback store when MONGODB_URI is not configured.
// Useful in preview environments or first run.
const memory = {
  products: [...seedProducts],
  users: [] as any[],
  orders: [] as any[],
}

export function getMemory() {
  return memory
}

export async function getProductsCollection(): Promise<Collection | null> {
  const m = await getMongo()
  if (!m) return null
  const col = m.collection("products")
  // Ensure seeded at least once
  const count = await col.countDocuments()
  if (count === 0) {
    await col.insertMany(seedProducts.map((p) => ({ ...p, _id: p._id })))
  }
  return col
}

export async function getUsersCollection(): Promise<Collection | null> {
  const m = await getMongo()
  if (!m) return null
  return m.collection("users")
}

export async function getOrdersCollection(): Promise<Collection | null> {
  const m = await getMongo()
  if (!m) return null
  return m.collection("orders")
}
