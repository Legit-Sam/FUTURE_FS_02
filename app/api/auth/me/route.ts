import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyJwt } from "@/lib/jwt"
import { findUserByEmail } from "@/lib/repositories/users"

export async function GET() {
  const token = cookies().get("token")?.value
  const payload = token ? verifyJwt<{ sub: string; email: string }>(token) : null
  if (!payload?.email) return NextResponse.json({ user: null })
  const user = await findUserByEmail(payload.email)
  if (!user) return NextResponse.json({ user: null })
  return NextResponse.json({ user: { _id: user._id, email: user.email, name: user.name ?? null } })
}
