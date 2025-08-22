import { randomUUID } from "crypto"
import { getMemory, getOrdersCollection } from "@/lib/db"

export type OrderInput = {
  userId?: string | null
  items: { id: string; title: string; price: number; quantity: number; image?: string }[]
  totals: { subtotal: number; tax: number; total: number }
  customer: { name: string; email: string; address: string; city: string; country: string; postalCode: string }
}

export async function createOrder(input: OrderInput) {
  const col = await getOrdersCollection()
  const now = new Date()
  if (!col) {
    const _id = randomUUID()
    const order = { _id, ...input, createdAt: now.toISOString() }
    getMemory().orders.unshift(order)
    return order
  }
  const doc = { ...input, createdAt: now }
  const res = await col.insertOne(doc as any)
  return { _id: String(res.insertedId), ...doc }
}

export async function listOrdersByUser(userId: string) {
  const col = await getOrdersCollection()
  if (!col) {
    return getMemory().orders.filter((o) => o.userId === userId)
  }
  const items = await col.find({ userId }).sort({ createdAt: -1 }).toArray()
  return items.map((i: any) => ({ ...i, _id: String(i._id) }))
}
