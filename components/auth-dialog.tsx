"use client"

import { useState } from "react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useAuthStore } from "@/store/auth-store"

const RegisterSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email(),
  password: z.string().min(6),
})
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export function AuthDialog() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<"login" | "register">("login")
  const setMe = useAuthStore((s) => s.setMe)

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
      alert(data?.error || "Authentication failed")
      return
    }
    setMe(data.user)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {mode === "login" ? "Log In" : "Sign Up"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "login" ? "Log In" : "Create Account"}</DialogTitle>
        </DialogHeader>
        <form className="grid gap-3" onSubmit={form.handleSubmit(onSubmit)}>
          {mode === "register" && (
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.name.message)}</p>
              )}
            </div>
          )}
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...form.register("email")} />
            {form.formState.errors.email && (
              <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.email.message)}</p>
            )}
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" {...form.register("password")} />
            {form.formState.errors.password && (
              <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.password.message)}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit">{mode === "login" ? "Log In" : "Sign Up"}</Button>
            <Button type="button" variant="ghost" onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? "Need an account? Sign Up" : "Have an account? Log In"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
