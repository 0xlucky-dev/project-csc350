# Step 0.7 — เขียน `packages/shared/src/validators.ts`

**ไฟล์ที่ต้องแก้:** `packages/shared/src/validators.ts`  
**ทำโดย:** บอล  
**เวลาประมาณ:** 20–25 นาที

---

## ทำอะไรใน step นี้?

เขียน Zod schemas สำหรับ validate ข้อมูลที่รับเข้ามาจาก API ก่อนบันทึกลง database

**Zod คืออะไร?**  
Library ที่ใช้ตรวจสอบว่าข้อมูลที่ส่งมาถูกต้องหรือไม่ เช่น ถ้า API รับ `price` มา Zod จะตรวจว่าเป็นตัวเลขจริงไหม เป็น 0 หรือติดลบไหม ถ้าผิดจะ return error กลับไปทันทีโดยไม่ต้องเขียน if-else เอง

**ทำไมต้องแยกไว้ใน `packages/shared/`?**  
เพราะ schemas เดียวกันถูกใช้ทั้งใน admin API และ customer API ไม่ต้องเขียนซ้ำ

---

## เปิดไฟล์ที่ต้องแก้

```
packages/shared/src/validators.ts
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — import Zod

**คัดลอกโค้ดนี้ลงไฟล์ (ต่อจาก comment header):**

```ts
import { z } from 'zod'
```

**อธิบาย:**

`z` คือ object หลักของ Zod ทุกอย่างเริ่มจาก `z.` เช่น `z.string()`, `z.number()`, `z.object()`

---

### ส่วนที่ 2 — `accountFormSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```ts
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
```

**อธิบาย:**

`z.string().date()` — ต้องเป็น string ที่เป็น date format เช่น "2025-06-01"

`.optional().nullable()` — ส่งมาเป็น `null` ก็ได้ หรือไม่ส่งมาเลยก็ได้

---

### ส่วนที่ 3 — `priceUpdateSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```ts
// priceUpdateSchema — validate ข้อมูลแก้ไขราคาเช่า
// ใช้ใน: PUT /api/admin/prices/[id]
export const priceUpdateSchema = z.object({
  price: z.number().positive(),
  duration_days: z.number().int().positive(),
  description: z.string().optional(),
  is_active: z.boolean(),
})
```

**อธิบาย:**

`.positive()` — ต้องมากกว่า 0

`.int()` — ต้องเป็นจำนวนเต็ม

---

### ส่วนที่ 4 — `loginSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```ts
// loginSchema — validate ข้อมูล login ของ admin
// ใช้ใน: POST /api/admin/auth/login
export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})
```

---

### ส่วนที่ 5 — `lineUrlSchema` และ `facebookUrlSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```ts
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
```

**อธิบาย:**

`.refine((val) => condition, { message: '...' })` — เพิ่มเงื่อนไข custom

---

### ส่วนที่ 6 — `rentalStatusSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```ts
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
```

**อธิบาย:**

`.superRefine()` — เพิ่มเงื่อนไขที่ซับซ้อนกว่า `.refine()` สามารถเช็คหลาย field พร้อมกันได้

`ctx.addIssue()` — เพิ่ม error message ที่ field ที่ระบุ

---

## ไฟล์สุดท้ายที่ควรได้

```ts
// packages/shared/src/validators.ts
// หน้าที่: Zod schemas สำหรับ validate ข้อมูลก่อนบันทึก database
// import ใช้ใน: apps/admin/src/app/api/**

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
```

---

## ตรวจสอบว่าถูกต้อง

รันใน terminal:

```bash
cd packages/shared
npx tsc --noEmit
```

ไม่มี error = ผ่าน

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.7 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.8 — db.ts**
