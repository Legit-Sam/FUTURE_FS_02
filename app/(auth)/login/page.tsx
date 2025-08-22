"use client"

import { useState } from "react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/auth-store"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

const RegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

const LoginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export default function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login")
  const setMe = useAuthStore((s) => s.setMe)
  const router = useRouter()

  const form = useForm<any>({
    resolver: zodResolver(mode === "login" ? LoginSchema : RegisterSchema),
    defaultValues: { name: "", email: "", password: "" },
  })

  async function onSubmit(values: any) {
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register"
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })
    const data = await res.json()

    if (!res.ok) {
      toast.error(data?.error || "Authentication failed")
      return
    }

    setMe(data.user)

    if (mode === "register") {
      toast.success("Account created successfully 🎉")
      router.push("/") // redirect to home
    } else {
      toast.success("Welcome back 👋")
    }
  }

  return (
    <div className="w-full max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-xl">
      <h2 className="text-2xl font-bold mb-4 text-center">
        {mode === "login" ? "Log In" : "Create Account"}
      </h2>

      <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
        {mode === "register" && (
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-sm text-red-500 mt-1">
                {String(form.formState.errors.name.message)}
              </p>
            )}
          </div>
        )}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...form.register("email")} />
          {form.formState.errors.email && (
            <p className="text-sm text-red-500 mt-1">
              {String(form.formState.errors.email.message)}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...form.register("password")} />
          {form.formState.errors.password && (
            <p className="text-sm text-red-500 mt-1">
              {String(form.formState.errors.password.message)}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full">
          {mode === "login" ? "Log In" : "Sign Up"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login"
            ? "Need an account? Sign Up"
            : "Have an account? Log In"}
        </Button>
      </form>
    </div>
  )
}
