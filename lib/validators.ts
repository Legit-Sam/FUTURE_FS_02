import { z } from "zod"

export const CheckoutServerSchema = z.object({
  customer: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    address: z.string().min(5),
    city: z.string().min(2),
    country: z.string().min(2),
    postalCode: z.string().min(3),
  }),
  items: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      price: z.number().min(0),
      quantity: z.number().int().min(1),
      image: z.string().optional(),
    }),
  ),
  totals: z.object({
    subtotal: z.number().min(0),
    tax: z.number().min(0),
    total: z.number().min(0),
  }),
})

export const RegisterSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email(),
  password: z.string().min(6),
})

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})
