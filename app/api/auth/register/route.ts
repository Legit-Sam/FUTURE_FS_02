import { NextResponse } from "next/server"
import { RegisterSchema } from "@/lib/validators"
import { createUser, findUserByEmail } from "@/lib/repositories/users"
import { signJwt } from "@/lib/jwt"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = RegisterSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const exists = await findUserByEmail(parsed.data.email)
    if (exists) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const user = await createUser(parsed.data)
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
