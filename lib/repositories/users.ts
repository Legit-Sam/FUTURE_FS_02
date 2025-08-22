import { getMemory, getUsersCollection } from "@/lib/db"
import bcrypt from "bcryptjs"

export type UserInput = { name?: string; email: string; password: string }
export type User = { _id: string; name?: string | null; email: string; passwordHash: string }

export async function findUserByEmail(email: string): Promise<User | null> {
  const col = await getUsersCollection()
  if (!col) {
    return (getMemory().users as User[]).find((u) => u.email.toLowerCase() === email.toLowerCase()) || null
  }
  const u = await col.findOne({ email: { $regex: `^${email}$`, $options: "i" } })
  if (!u) return null
  return { _id: String(u._id), name: u.name ?? null, email: u.email, passwordHash: u.passwordHash }
}

export async function createUser(input: UserInput): Promise<User> {
  const passwordHash = await bcrypt.hash(input.password, 10)
  const col = await getUsersCollection()
  if (!col) {
    const user: User = {
      _id: crypto.randomUUID(),
      name: input.name || null,
      email: input.email,
      passwordHash,
    }
    getMemory().users.push(user)
    return user
  }
  const res = await col.insertOne({ name: input.name || null, email: input.email, passwordHash })
  return { _id: String(res.insertedId), name: input.name || null, email: input.email, passwordHash }
}

export async function verifyUser(email: string, password: string): Promise<User | null> {
  const user = await findUserByEmail(email)
  if (!user) return null
  const ok = await bcrypt.compare(password, user.passwordHash)
  return ok ? user : null
}
