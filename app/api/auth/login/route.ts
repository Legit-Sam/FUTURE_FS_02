import { NextResponse } from "next/server"
import { LoginSchema } from "@/lib/validators"
import { signJwt } from "@/lib/jwt"
import { verifyUser } from "@/lib/repositories/users"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = LoginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const user = await verifyUser(parsed.data.email, parsed.data.password)
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const token = signJwt({ sub: user._id, email: user.email })

    // ✅ Await cookies() before using it
    const cookieStore = await cookies()
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
    })

    return NextResponse.json({
      user: { _id: user._id, email: user.email, name: user.name ?? null },
    })
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
