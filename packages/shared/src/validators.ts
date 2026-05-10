// packages/shared/src/validators.ts
// zod schemas สำหรับ validate ก่อนบันทึก db

import { z } from 'zod'

// POST /api/admin/auth/login
export const loginSchema = z.object({
  username: z.string().min(4, 'กรุณากรอก username'),
  password: z.string().min(8, 'กรุณากรอก password'),
})

// POST /api/admin/accounts
export const accountCreateSchema = z.object({
  account_number: z.string().min(1).max(50),
  account_name: z.string().max(100).optional(),
  notes: z.string().optional(),
  game_ids: z.array(z.number()).optional(),          // [1, 2, 3]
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

// PUT /api/admin/accounts/[id] — เหมือน create แต่ไม่มี account_number
export const accountUpdateSchema = accountCreateSchema.omit({ account_number: true })

// POST /api/admin/games
export const gameSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อเกม'),
  title_en: z.string().optional(),
  image_url: z.string().optional(),
  thumbnail_url: z.string().optional(),
  playstation_url: z.string().optional(),
  genre: z.string().optional(),
})

// PUT /api/admin/prices/[id]
export const priceUpdateSchema = z.object({
  price: z.number().positive('ราคาต้องมากกว่า 0'),
  duration_days: z.number().int().positive(),
  description: z.string().optional(),
  is_active: z.boolean(),
})

// PUT /api/admin/settings/line_url
export const lineUrlSchema = z.string().refine(
  (val) => !val || val.startsWith('https://line.me/'),
  { message: 'LINE URL ต้องขึ้นต้นด้วย https://line.me/' }
)

// PUT /api/admin/settings/facebook_url
export const facebookUrlSchema = z.string().refine(
  (val) =>
    !val ||
    val.startsWith('https://facebook.com/') ||
    val.startsWith('https://www.facebook.com/'),
  { message: 'Facebook URL ต้องขึ้นต้นด้วย https://facebook.com/' }
)
