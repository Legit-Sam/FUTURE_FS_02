import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyJwt } from "@/lib/jwt"
import { listOrdersByUser } from "@/lib/repositories/orders"

export async function GET() {
  const token = cookies().get("token")?.value
  const payload = token ? verifyJwt<{ sub: string }>(token) : null
  if (!payload?.sub) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const orders = await listOrdersByUser(payload.sub)
  return NextResponse.json({ orders })
}
