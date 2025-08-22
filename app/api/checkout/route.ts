import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { CheckoutServerSchema } from "@/lib/validators"
import { createOrder } from "@/lib/repositories/orders"
import { verifyJwt } from "@/lib/jwt"

// Simulated checkout. Validates payload and creates an order (no payment).
export async function POST(req: Request) {
  try {
    const json = await req.json()
    const parsed = CheckoutServerSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checkout data" }, { status: 400 })
    }
    const token = cookies().get("token")?.value
    const payload = token ? verifyJwt<{ sub: string }>(token) : null
    const userId = payload?.sub ?? null

    const order = await createOrder({
      ...parsed.data,
      userId,
    })

    return NextResponse.json({ ok: true, order })
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
