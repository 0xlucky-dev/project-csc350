// packages/shared/src/validators.ts
// Zod schemas สำหรับ validate ข้อมูลก่อนบันทึก database

import { z } from 'zod'

// accountFormSchema — validate ข้อมูล account form
// ใช้ใน: POST /api/admin/accounts, PUT /api/admin/accounts/[id]
export const accountFormSchema = z.object({
  account_number: z.string().min(1).max(50),
  account_name: z.string().max(100).optional(),
  status: z.enum(['available', 'rented']),
  rented_until: z.string().date().optional().nullable(),
  renter_contact: z.string().max(255).optional(),
  notes: z.string().optional(),
})

// priceUpdateSchema — validate ข้อมูลแก้ไขราคาเช่า
// ใช้ใน: PUT /api/admin/prices/[id]
export const priceUpdateSchema = z.object({
  price: z.number().positive(),
  duration_days: z.number().int().positive(),
  description: z.string().optional(),
  is_active: z.boolean(),
})

// loginSchema — validate ข้อมูล login ของ admin
// ใช้ใน: POST /api/admin/auth/login
export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})

// lineUrlSchema — validate URL LINE
// ใช้ใน: PUT /api/admin/settings/line_url
export const lineUrlSchema = z.string().refine(
  (val) => val.startsWith('https://line.me/'),
  { message: 'LINE URL ต้องขึ้นต้นด้วย https://line.me/' }
)

// facebookUrlSchema — validate URL Facebook
// ใช้ใน: PUT /api/admin/settings/facebook_url
export const facebookUrlSchema = z.string().refine(
  (val) =>
    val.startsWith('https://facebook.com/') ||
    val.startsWith('https://www.facebook.com/'),
  { message: 'Facebook URL ต้องขึ้นต้นด้วย https://facebook.com/ หรือ https://www.facebook.com/' }
)

// rentalStatusSchema — validate สถานะการเช่า
// เมื่อ status เป็น 'rented' ต้องมี rented_until และต้องเป็นวันในอนาคต
// เมื่อ status เป็น 'available' ต้องไม่มี rented_until
export const rentalStatusSchema = z
  .object({
    status: z.enum(['available', 'rented']),
    rented_until: z.string().date().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'rented') {
      if (!data.rented_until) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['rented_until'],
          message: 'ต้องระบุวันที่คืนเมื่อสถานะเป็น rented',
        })
        return
      }
      const rentedUntil = new Date(data.rented_until)
      if (rentedUntil <= new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['rented_until'],
          message: 'วันที่คืนต้องเป็นวันในอนาคต',
        })
      }
    } else if (data.status === 'available') {
      if (data.rented_until != null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['rented_until'],
          message: 'ต้องล้างวันที่คืนเมื่อสถานะเป็น available',
        })
      }
    }
  })

// accountCreateSchema — validate ตอนสร้าง account ใหม่
export const accountCreateSchema = z.object({
  account_number: z.string().min(1).max(50),
  account_name: z.string().max(100).optional(),
  notes: z.string().optional(),
  game_ids: z.array(z.number().int().positive()).optional(),
  price_ps5_own: z.number().positive().optional().nullable(),
  price_ps5_shop: z.number().positive().optional().nullable(),
  price_ps4: z.number().positive().optional().nullable(),
  status_ps5_own: z.enum(['available', 'rented']).optional(),
  status_ps5_shop: z.enum(['available', 'rented']).optional(),
  status_ps4: z.enum(['available', 'rented']).optional(),
  rented_until_ps5_own: z.string().optional().nullable(),
  rented_until_ps5_shop: z.string().optional().nullable(),
  rented_until_ps4: z.string().optional().nullable(),
})

// accountUpdateSchema — validate ตอนแก้ไข account
export const accountUpdateSchema = z.object({
  account_name: z.string().max(100).optional(),
  notes: z.string().optional(),
  game_ids: z.array(z.number().int().positive()).optional(),
  price_ps5_own: z.number().positive().optional().nullable(),
  price_ps5_shop: z.number().positive().optional().nullable(),
  price_ps4: z.number().positive().optional().nullable(),
  status_ps5_own: z.enum(['available', 'rented']).optional(),
  status_ps5_shop: z.enum(['available', 'rented']).optional(),
  status_ps4: z.enum(['available', 'rented']).optional(),
  rented_until_ps5_own: z.string().optional().nullable(),
  rented_until_ps5_shop: z.string().optional().nullable(),
  rented_until_ps4: z.string().optional().nullable(),
})

// gameSchema — validate ตอนสร้างเกมใหม่
export const gameSchema = z.object({
  title: z.string().min(1),
  title_en: z.string().optional(),
  image_url: z.string().optional(),
  thumbnail_url: z.string().optional(),
  playstation_url: z.string().optional(),
  genre: z.string().optional(),
})
