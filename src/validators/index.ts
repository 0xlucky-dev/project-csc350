// src/validators/index.ts
// Zod schemas สำหรับ validate ข้อมูลก่อนบันทึก database
// บอล ดูแลไฟล์นี้

import { z } from 'zod'

// validate ข้อมูล login
export const loginSchema = z.object({
  username: z.string().min(1, 'กรุณากรอก username'),
  password: z.string().min(1, 'กรุณากรอก password'),
})

// validate ข้อมูลสร้าง/แก้ไข account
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

// validate ข้อมูลแก้ไข account (ไม่ต้องมี account_number)
export const accountUpdateSchema = accountSchema.omit({ account_number: true })

// validate ข้อมูลสร้างเกม
export const gameSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อเกม'),
  title_en: z.string().optional(),
  image_url: z.string().optional(),
  thumbnail_url: z.string().optional(),
  playstation_url: z.string().optional(),
  genre: z.string().optional(),
})

// validate ข้อมูลแก้ไขราคา
export const priceUpdateSchema = z.object({
  price: z.number().positive('ราคาต้องมากกว่า 0'),
  duration_days: z.number().int().positive(),
  description: z.string().optional(),
  is_active: z.boolean(),
})

// validate URL Line
export const lineUrlSchema = z.string().refine(
  (val) => !val || val.startsWith('https://line.me/'),
  { message: 'LINE URL ต้องขึ้นต้นด้วย https://line.me/' }
)

// validate URL Facebook
export const facebookUrlSchema = z.string().refine(
  (val) =>
    !val ||
    val.startsWith('https://facebook.com/') ||
    val.startsWith('https://www.facebook.com/'),
  { message: 'Facebook URL ต้องขึ้นต้นด้วย https://facebook.com/' }
)
