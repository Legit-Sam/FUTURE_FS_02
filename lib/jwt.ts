import jwt from "jsonwebtoken"

const SECRET = process.env.JWT_SECRET || "dev-insecure-secret"

export function signJwt(payload: any, expiresIn = "7d") {
  return jwt.sign(payload, SECRET, { expiresIn })
}

export function verifyJwt<T = any>(token: string): T | null {
  try {
    return jwt.verify(token, SECRET) as T
  } catch {
    return null
  }
}
