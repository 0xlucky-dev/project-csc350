// packages/shared/src/validators.ts
// Zod schemas ใช้ร่วมกันทั้ง customer และ admin

import { z } from 'zod'

export const loginSchema = z.object({
  username: z.string().min(1, 'กรุณากรอก username'),
  password: z.string().min(1, 'กรุณากรอก password'),
})

export const accountSchema = z.object({
  account_number: z.string().min(1).max(50),
  notes: z.string().optional(),
  game_ids: z.array(z.number()).optional(),
  price_ps5_own: z.number().nullable().optional(),
  price_ps5_shop: z.number().nullable().optional(),
  price_ps4: z.number().nullable().optional(),
  status_ps5_own: z.enum(['available', 'rented']).optional(),
  status_ps5_shop: z.enum(['available', 'rented']).optional(),
  status_ps4: z.enum(['available', 'rented']).optional(),
  rented_until_ps5_own: z.string().nullable().optional(),
  rented_until_ps5_shop: z.string().nullable().optional(),
  rented_until_ps4: z.string().nullable().optional(),
})

export const accountUpdateSchema = accountSchema.omit({ account_number: true })

export const gameSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อเกม'),
  title_en: z.string().optional(),
  image_url: z.string().optional(),
  thumbnail_url: z.string().optional(),
  playstation_url: z.string().optional(),
  genre: z.string().optional(),
})

export const priceUpdateSchema = z.object({
  price: z.number().positive(),
  duration_days: z.number().int().positive(),
  description: z.string().optional(),
  is_active: z.boolean(),
})
