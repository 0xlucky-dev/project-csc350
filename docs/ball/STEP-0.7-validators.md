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

### ส่วนที่ 2 — `loginSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```ts
// loginSchema — validate ข้อมูล login ของ admin
// ใช้ใน: POST /api/admin/auth/login
export const loginSchema = z.object({
  username: z.string().min(1, 'กรุณากรอก username'),  // string ที่ต้องมีอย่างน้อย 1 ตัวอักษร
  password: z.string().min(1, 'กรุณากรอก password'),  // string ที่ต้องมีอย่างน้อย 1 ตัวอักษร
})
```

**อธิบาย:**

`z.object({ ... })` — บอกว่า input ต้องเป็น object ที่มี fields ตามที่กำหนด

`z.string()` — field นี้ต้องเป็น string ถ้าส่ง number มา Zod จะ error

`.min(1, 'ข้อความ')` — ต้องมีความยาวอย่างน้อย 1 ตัว (ห้ามส่งค่าว่าง `""`) ถ้าผิดจะแสดงข้อความที่กำหนด

---

### ส่วนที่ 3 — `accountCreateSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```ts
// accountCreateSchema — validate ข้อมูลสร้าง account ใหม่
// ใช้ใน: POST /api/admin/accounts
export const accountCreateSchema = z.object({
  account_number: z.string().min(1).max(50),           // ต้องมี ความยาวไม่เกิน 50 ตัว
  account_name: z.string().max(100).optional(),        // optional — ไม่ส่งมาก็ได้
  notes: z.string().optional(),                        // optional — ไม่ส่งมาก็ได้
  game_ids: z.array(z.number()).optional(),             // optional — array ของ game id เช่น [1, 2, 3]
  price_ps5_own: z.number().nullable().optional(),     // optional — ตัวเลขหรือ null
  price_ps5_shop: z.number().nullable().optional(),    // optional — ตัวเลขหรือ null
  price_ps4: z.number().nullable().optional(),         // optional — ตัวเลขหรือ null
  status_ps5_own: z.enum(['available', 'rented']).optional(),   // optional — ค่าได้แค่ 2 อย่าง
  status_ps5_shop: z.enum(['available', 'rented']).optional(),  // optional — ค่าได้แค่ 2 อย่าง
  status_ps4: z.enum(['available', 'rented']).optional(),       // optional — ค่าได้แค่ 2 อย่าง
  rented_until_ps5_own: z.string().nullable().optional(),   // optional — ISO date string หรือ null
  rented_until_ps5_shop: z.string().nullable().optional(),  // optional — ISO date string หรือ null
  rented_until_ps4: z.string().nullable().optional(),       // optional — ISO date string หรือ null
})
```

**อธิบาย:**

`.optional()` — field นี้ไม่ต้องส่งมาก็ได้ ถ้าไม่ส่งค่าจะเป็น `undefined`

`.nullable()` — field นี้ส่งเป็น `null` ได้ (ต่างจาก optional ที่ไม่ส่งเลย)

`.nullable().optional()` — ส่งมาเป็น `null` ก็ได้ หรือไม่ส่งมาเลยก็ได้

`z.enum(['available', 'rented'])` — ค่าต้องเป็นหนึ่งใน array นี้เท่านั้น ถ้าส่ง `'unknown'` มา Zod จะ error

`z.array(z.number())` — ต้องเป็น array ที่ทุก element เป็น number เช่น `[1, 2, 3]`

---

### ส่วนที่ 4 — `accountUpdateSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```ts
// accountUpdateSchema — validate ข้อมูลแก้ไข account
// ใช้ใน: PUT /api/admin/accounts/[id]
// เหมือน accountCreateSchema แต่ไม่มี account_number (เปลี่ยนหมายเลขไอดีไม่ได้)
export const accountUpdateSchema = accountCreateSchema.omit({ account_number: true })
```

**อธิบาย:**

`.omit({ account_number: true })` — สร้าง schema ใหม่จาก `accountCreateSchema` แต่ตัด field `account_number` ออก เพราะตอน update ไม่อนุญาตให้เปลี่ยนหมายเลขไอดี

ไม่ต้องเขียน schema ใหม่ทั้งหมด แค่ต่อยอดจากอันเดิม

---

### ส่วนที่ 5 — `gameSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```ts
// gameSchema — validate ข้อมูลสร้าง/แก้ไขเกม
// ใช้ใน: POST /api/admin/games
export const gameSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อเกม'),  // ต้องมี ห้ามว่าง
  title_en: z.string().optional(),                // optional — ชื่อภาษาอังกฤษ
  image_url: z.string().optional(),               // optional — URL รูปภาพ
  thumbnail_url: z.string().optional(),           // optional — URL รูปภาพขนาดเล็ก
  playstation_url: z.string().optional(),         // optional — URL PlayStation Store
  genre: z.string().optional(),                   // optional — ประเภทเกม
})
```

---

### ส่วนที่ 6 — `priceUpdateSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```ts
// priceUpdateSchema — validate ข้อมูลแก้ไขราคาเช่า
// ใช้ใน: PUT /api/admin/prices/[id]
export const priceUpdateSchema = z.object({
  price: z.number().positive('ราคาต้องมากกว่า 0'),  // ต้องเป็นตัวเลขที่มากกว่า 0
  duration_days: z.number().int().positive(),        // ต้องเป็นจำนวนเต็มที่มากกว่า 0
  description: z.string().optional(),               // optional — คำอธิบาย
  is_active: z.boolean(),                           // ต้องเป็น true หรือ false เท่านั้น
})
```

**อธิบาย:**

`.positive()` — ต้องมากกว่า 0 (ราคา 0 บาทหรือติดลบไม่ได้)

`.int()` — ต้องเป็นจำนวนเต็ม (7.5 วันไม่ได้)

`z.boolean()` — ต้องเป็น `true` หรือ `false` เท่านั้น

---

### ส่วนที่ 7 — `lineUrlSchema` และ `facebookUrlSchema`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```ts
// lineUrlSchema — validate URL LINE
// ใช้ใน: PUT /api/admin/settings/line_url
export const lineUrlSchema = z.string().refine(
  (val) => !val || val.startsWith('https://line.me/'),  // ถ้ามีค่า ต้องขึ้นต้นด้วย https://line.me/
  { message: 'LINE URL ต้องขึ้นต้นด้วย https://line.me/' }
)

// facebookUrlSchema — validate URL Facebook
// ใช้ใน: PUT /api/admin/settings/facebook_url
export const facebookUrlSchema = z.string().refine(
  (val) =>
    !val ||
    val.startsWith('https://facebook.com/') ||
    val.startsWith('https://www.facebook.com/'),  // รองรับทั้ง 2 รูปแบบ
  { message: 'Facebook URL ต้องขึ้นต้นด้วย https://facebook.com/' }
)
```

**อธิบาย:**

`.refine((val) => condition, { message: '...' })` — เพิ่มเงื่อนไข custom ที่ Zod ไม่มีให้ built-in

`!val || val.startsWith(...)` — ถ้า val เป็นค่าว่าง `""` ให้ผ่านได้ (ลบ URL ออกได้) แต่ถ้ามีค่าต้องขึ้นต้นถูกต้อง

---

## ไฟล์สุดท้ายที่ควรได้

```ts
// packages/shared/src/validators.ts
// หน้าที่: Zod schemas สำหรับ validate ข้อมูลก่อนบันทึก database
// import ใช้ใน: apps/admin/src/app/api/**

import { z } from 'zod'

// loginSchema — validate ข้อมูล login ของ admin
// ใช้ใน: POST /api/admin/auth/login
export const loginSchema = z.object({
  username: z.string().min(1, 'กรุณากรอก username'),  // string ที่ต้องมีอย่างน้อย 1 ตัวอักษร
  password: z.string().min(1, 'กรุณากรอก password'),  // string ที่ต้องมีอย่างน้อย 1 ตัวอักษร
})

// accountCreateSchema — validate ข้อมูลสร้าง account ใหม่
// ใช้ใน: POST /api/admin/accounts
export const accountCreateSchema = z.object({
  account_number: z.string().min(1).max(50),           // ต้องมี ความยาวไม่เกิน 50 ตัว
  account_name: z.string().max(100).optional(),        // optional — ไม่ส่งมาก็ได้
  notes: z.string().optional(),                        // optional — ไม่ส่งมาก็ได้
  game_ids: z.array(z.number()).optional(),             // optional — array ของ game id เช่น [1, 2, 3]
  price_ps5_own: z.number().nullable().optional(),     // optional — ตัวเลขหรือ null
  price_ps5_shop: z.number().nullable().optional(),    // optional — ตัวเลขหรือ null
  price_ps4: z.number().nullable().optional(),         // optional — ตัวเลขหรือ null
  status_ps5_own: z.enum(['available', 'rented']).optional(),   // optional — ค่าได้แค่ 2 อย่าง
  status_ps5_shop: z.enum(['available', 'rented']).optional(),  // optional — ค่าได้แค่ 2 อย่าง
  status_ps4: z.enum(['available', 'rented']).optional(),       // optional — ค่าได้แค่ 2 อย่าง
  rented_until_ps5_own: z.string().nullable().optional(),   // optional — ISO date string หรือ null
  rented_until_ps5_shop: z.string().nullable().optional(),  // optional — ISO date string หรือ null
  rented_until_ps4: z.string().nullable().optional(),       // optional — ISO date string หรือ null
})

// accountUpdateSchema — validate ข้อมูลแก้ไข account
// ใช้ใน: PUT /api/admin/accounts/[id]
// เหมือน accountCreateSchema แต่ไม่มี account_number (เปลี่ยนหมายเลขไอดีไม่ได้)
export const accountUpdateSchema = accountCreateSchema.omit({ account_number: true })

// gameSchema — validate ข้อมูลสร้าง/แก้ไขเกม
// ใช้ใน: POST /api/admin/games
export const gameSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อเกม'),  // ต้องมี ห้ามว่าง
  title_en: z.string().optional(),                // optional — ชื่อภาษาอังกฤษ
  image_url: z.string().optional(),               // optional — URL รูปภาพ
  thumbnail_url: z.string().optional(),           // optional — URL รูปภาพขนาดเล็ก
  playstation_url: z.string().optional(),         // optional — URL PlayStation Store
  genre: z.string().optional(),                   // optional — ประเภทเกม
})

// priceUpdateSchema — validate ข้อมูลแก้ไขราคาเช่า
// ใช้ใน: PUT /api/admin/prices/[id]
export const priceUpdateSchema = z.object({
  price: z.number().positive('ราคาต้องมากกว่า 0'),  // ต้องเป็นตัวเลขที่มากกว่า 0
  duration_days: z.number().int().positive(),        // ต้องเป็นจำนวนเต็มที่มากกว่า 0
  description: z.string().optional(),               // optional — คำอธิบาย
  is_active: z.boolean(),                           // ต้องเป็น true หรือ false เท่านั้น
})

// lineUrlSchema — validate URL LINE
// ใช้ใน: PUT /api/admin/settings/line_url
export const lineUrlSchema = z.string().refine(
  (val) => !val || val.startsWith('https://line.me/'),  // ถ้ามีค่า ต้องขึ้นต้นด้วย https://line.me/
  { message: 'LINE URL ต้องขึ้นต้นด้วย https://line.me/' }
)

// facebookUrlSchema — validate URL Facebook
// ใช้ใน: PUT /api/admin/settings/facebook_url
export const facebookUrlSchema = z.string().refine(
  (val) =>
    !val ||
    val.startsWith('https://facebook.com/') ||
    val.startsWith('https://www.facebook.com/'),  // รองรับทั้ง 2 รูปแบบ
  { message: 'Facebook URL ต้องขึ้นต้นด้วย https://facebook.com/' }
)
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
