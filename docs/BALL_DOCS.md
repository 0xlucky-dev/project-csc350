# เอกสารส่วนของบอล — Backend, API, Auth, Database

> ไฟล์นี้ตอบคำถามอาจารย์ได้ทุกข้อ เปิดหาตามหัวข้อได้เลย

---

## สารบัญ

1. [โครงสร้างไฟล์ที่บอลดูแล](#1-โครงสร้างไฟล์)
2. [packages/shared — ฐานข้อมูลและ types](#2-packageshared)
3. [middleware.ts — ระบบ Auth](#3-middlewarets)
4. [lib/auth.ts — JWT](#4-libauthts)
5. [API: Login](#5-api-login)
6. [API: Accounts (ลูกค้า)](#6-api-accounts-ลูกค้า)
7. [API: Prices (ลูกค้า)](#7-api-prices-ลูกค้า)
8. [API: Settings Contact (ลูกค้า)](#8-api-settings-contact-ลูกค้า)
9. [API: Admin Accounts](#9-api-admin-accounts)
10. [API: Admin Games](#10-api-admin-games)
11. [API: Admin Prices](#11-api-admin-prices)
12. [API: Admin Settings](#12-api-admin-settings)
13. [API: Admin Users](#13-api-admin-users)
14. [ตารางสรุป API ทั้งหมด](#14-ตารางสรุป-api)

---

## 1. โครงสร้างไฟล์

```
บอลดูแลไฟล์เหล่านี้ทั้งหมด:

packages/shared/
├── prisma/schema.prisma          ← โครงสร้าง database (ไผ่เขียน บอล setup)
├── src/db.ts                     ← สร้าง PrismaClient เชื่อม SQLite
├── src/types.ts                  ← TypeScript types ทั้งหมด
├── src/validators.ts             ← Zod schemas validate input
└── src/index.ts                  ← export ทุกอย่าง

apps/admin/src/
├── middleware.ts                 ← ตรวจ JWT ก่อนเข้า /dashboard
├── lib/auth.ts                   ← sign/verify JWT token
└── app/api/admin/
    ├── auth/route.ts             ← POST login
    ├── accounts/route.ts         ← GET list / POST create
    ├── accounts/[id]/route.ts    ← PUT update / DELETE
    ├── games/route.ts            ← GET list / POST create
    ├── games/[id]/route.ts       ← DELETE
    ├── games/search/route.ts     ← GET autocomplete
    ├── prices/route.ts           ← GET list
    ├── prices/[id]/route.ts      ← PUT update
    ├── settings/route.ts         ← GET list
    ├── settings/[key]/route.ts   ← PUT update
    ├── users/route.ts            ← GET list / POST create
    └── users/[id]/route.ts       ← PUT update / DELETE

apps/customer/src/app/api/
├── accounts/route.ts             ← GET accounts (ลูกค้า)
├── prices/route.ts               ← GET prices (ลูกค้า)
└── settings/contact/route.ts     ← GET contact URLs (ลูกค้า)
```

---

## 2. packages/shared

### `packages/shared/src/db.ts` — PrismaClient

```ts
// บรรทัด 4-7: สร้าง PrismaClient แบบ singleton
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }
const prisma = globalForPrisma.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

**ทำไมต้อง singleton?**
Next.js มี hot reload ตอน dev ถ้าสร้าง PrismaClient ใหม่ทุกครั้งจะเกิด connection leak
singleton ทำให้ใช้ instance เดิมตลอด

**Q: ไฟล์นี้ทำอะไร?**
สร้าง connection ไปยัง SQLite database ผ่าน Prisma ORM

---

### `packages/shared/src/types.ts` — TypeScript Types

| Type | ใช้ที่ไหน |
|------|----------|
| `Account` | ข้อมูลไอดี PS ทั้งหมด รวม games[] |
| `Game` | ข้อมูลเกม 1 ชิ้น |
| `RentalPrice` | ราคาเช่า ps5_own / ps5_shop / ps4 |
| `ContactSettings` | URL Line, Facebook, contact |
| `ApiSuccess<T>` | response สำเร็จ `{ success: true, data: T }` |
| `ApiError` | response error `{ success: false, error: {...} }` |

---

### `packages/shared/src/validators.ts` — Zod Schemas

| Schema | ใช้ validate อะไร | ไฟล์ที่ใช้ |
|--------|------------------|-----------|
| `loginSchema` | `{ username, password }` | auth/route.ts |
| `accountSchema` | ข้อมูลสร้างไอดีใหม่ | accounts/route.ts POST |
| `accountUpdateSchema` | ข้อมูลแก้ไขไอดี (ไม่มี account_number) | accounts/[id]/route.ts PUT |
| `gameSchema` | ข้อมูลสร้างเกมใหม่ | games/route.ts POST |
| `priceUpdateSchema` | ข้อมูลแก้ราคา | prices/[id]/route.ts PUT |

**Q: Zod คืออะไร?**
Library validate ข้อมูลก่อนบันทึก DB ถ้าข้อมูลผิดจะ return error 400 ทันที ไม่ถึง database

---

## 3. middleware.ts

**ไฟล์:** `apps/admin/src/middleware.ts`

```ts
// บรรทัด 13-15: กำหนด path ที่ middleware ทำงาน
export const config = {
  matcher: ['/dashboard/:path*', '/api/admin/:path*'],
}
```

**ทำงานยังไง:**
1. ทุก request ที่เข้า `/dashboard/...` หรือ `/api/admin/...` จะผ่าน middleware ก่อน
2. ยกเว้น `/api/admin/auth` (login endpoint ต้องเข้าได้โดยไม่มี token)
3. ดึง token จาก cookie `admin_token` หรือ `Authorization: Bearer xxx` header
4. เรียก `verifyToken()` ตรวจสอบ
5. ถ้าไม่มี/ผิด → หน้าเว็บ redirect `/login`, API return 401

```ts
// บรรทัด 20-22: ยกเว้น login
if (pathname === '/api/admin/auth') {
  return NextResponse.next()
}

// บรรทัด 24-28: ดึง token
const cookieToken = request.cookies.get('admin_token')?.value ?? null
const authHeader = request.headers.get('authorization') ?? ''
const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
const token = bearerToken ?? cookieToken
```

**Q: middleware ทำงานที่ไหน?**
ทำงานบน Edge Runtime ก่อน request จะถึง page หรือ API route

---

## 4. lib/auth.ts

**ไฟล์:** `apps/admin/src/lib/auth.ts`

### `signToken(payload)` — สร้าง JWT

```ts
// บรรทัด 28-37
export async function signToken(payload): Promise<string> {
  const iat = Math.floor(Date.now() / 1000)  // เวลาปัจจุบัน (unix timestamp)
  const exp = iat + 86400                     // หมดอายุใน 24 ชั่วโมง (86400 วินาที)

  return new SignJWT({ ...payload, iat, exp })
    .setProtectedHeader({ alg: 'HS256' })     // algorithm HS256
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(secret)                             // sign ด้วย JWT_SECRET จาก .env
}
```

**Q: JWT คืออะไร?**
Token ที่ encode ข้อมูล user (id, username, role) แล้ว sign ด้วย secret key
ใครมี token นี้ก็ผ่าน middleware ได้ อายุ 24 ชั่วโมง

### `verifyToken(token)` — ตรวจสอบ JWT

```ts
// บรรทัด 40-46
export async function verifyToken(token): Promise<AdminJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)  // ตรวจ signature + expiry
    return payload as AdminJWTPayload
  } catch {
    return null  // token ผิดหรือหมดอายุ → return null
  }
}
```

**Q: ทำไมใช้ jose แทน jsonwebtoken?**
`jose` รองรับ Next.js Edge Runtime (ที่ middleware ใช้) แต่ `jsonwebtoken` ไม่รองรับ

---

## 5. API: Login

**ไฟล์:** `apps/admin/src/app/api/admin/auth/route.ts`
**URL:** `POST /api/admin/auth`

### รับค่าอะไร
```json
{ "username": "admin", "password": "1234" }
```

### ส่งอะไรกลับ
```json
{ "success": true, "token": "eyJhbGci..." }
```

### ขั้นตอนทำงาน (บรรทัดต่อบรรทัด)

| บรรทัด | ทำอะไร |
|--------|--------|
| 22-30 | parse JSON body ถ้า parse ไม่ได้ return 400 |
| 32-37 | validate ด้วย `loginSchema` ถ้าไม่มี username/password return 400 |
| 41-42 | query `AdminUser` จาก database ด้วย username |
| 43 | ถ้าไม่เจอ user หรือ is_active=false → return 401 |
| 45-47 | `bcrypt.compare()` เปรียบ password กับ hash ใน DB |
| 50-54 | `signToken()` สร้าง JWT token |
| 56-60 | อัพเดท `last_login` (ไม่ fail ถ้า error) |
| 62 | return `{ success: true, token }` |

**Q: ทำไม username ผิดกับ password ผิดได้ response เดียวกัน?**
ป้องกัน enumeration attack — ถ้า error ต่างกันจะรู้ว่า username มีอยู่หรือเปล่า

**Q: bcrypt คืออะไร?**
Library hash password ก่อนเก็บใน DB ไม่เก็บ plain text
`bcrypt.compare(password, hash)` เปรียบ password ที่กรอกกับ hash ใน DB

---

## 6. API: Accounts (ลูกค้า)

**ไฟล์:** `apps/customer/src/app/api/accounts/route.ts`
**URL:** `GET /api/accounts`

### ส่งอะไรกลับ
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "account_number": "1",
      "price_ps5_own": 350,
      "status_ps5_own": "available",
      "games": [{ "id": 1, "title": "God of War", "image_url": "..." }]
    }
  ]
}
```

### ขั้นตอนทำงาน

| บรรทัด | ทำอะไร |
|--------|--------|
| 14 | `export const revalidate = 0` — ไม่ cache ดึงใหม่ทุกครั้ง |
| 18-24 | `prisma.account.findMany()` ดึงทุก account พร้อม games (include relation) |
| 27-44 | `.map()` แปลงรูปแบบข้อมูล — แปลง DateTime เป็น ISO string |
| 46 | return JSON |

**Q: `include: { games: { include: { game: true } } }` คืออะไร?**
ดึง AccountGame (junction table) พร้อม Game ที่เชื่อมอยู่ในครั้งเดียว
ผลลัพธ์คือ account มี `games[]` ที่มีข้อมูลเกมครบ

---

## 7. API: Prices (ลูกค้า)

**ไฟล์:** `apps/customer/src/app/api/prices/route.ts`
**URL:** `GET /api/prices`

### ส่งอะไรกลับ
```json
{
  "success": true,
  "data": [
    { "id": 1, "rental_type": "ps5_own", "price": 350, "duration_days": 30, "is_active": true }
  ]
}
```

### ขั้นตอนทำงาน

| บรรทัด | ทำอะไร |
|--------|--------|
| 12 | `where: { is_active: true }` — ดึงเฉพาะราคาที่เปิดใช้งาน |
| 16-23 | `.map()` แปลง rental_type เป็น TypeScript type |

---

## 8. API: Settings Contact (ลูกค้า)

**ไฟล์:** `apps/customer/src/app/api/settings/contact/route.ts`
**URL:** `GET /api/settings/contact`

### ส่งอะไรกลับ
```json
{
  "success": true,
  "data": {
    "contact_url": null,
    "line_url": "https://line.me/...",
    "facebook_url": "https://facebook.com/..."
  }
}
```

### ขั้นตอนทำงาน

| บรรทัด | ทำอะไร |
|--------|--------|
| 14-18 | ดึงเฉพาะ 3 keys จาก Setting table |
| 20-23 | แปลง array เป็น object `{ key: value }` |
| 25-29 | สร้าง ContactSettings object |

---

## 9. API: Admin Accounts

### GET /api/admin/accounts
**ไฟล์:** `apps/admin/src/app/api/admin/accounts/route.ts` — function `GET` บรรทัด 13

ดึงทุก account พร้อม games เหมือน customer แต่มี `game_count` เพิ่มมา

### POST /api/admin/accounts
**ไฟล์:** `apps/admin/src/app/api/admin/accounts/route.ts` — function `POST` บรรทัด 52

**รับค่า:**
```json
{
  "account_number": "5",
  "price_ps5_own": 350,
  "price_ps5_shop": 250,
  "price_ps4": null,
  "status_ps5_own": "available",
  "game_ids": [1, 2, 3]
}
```

| บรรทัด | ทำอะไร |
|--------|--------|
| 52-60 | parse + validate ด้วย `accountSchema` |
| 68-84 | `prisma.account.create()` สร้าง account |
| 79-83 | ถ้ามี `game_ids` สร้าง AccountGame records พร้อมกัน |
| 87-91 | ถ้า error P2002 = account_number ซ้ำ → return 409 |

### PUT /api/admin/accounts/[id]
**ไฟล์:** `apps/admin/src/app/api/admin/accounts/[id]/route.ts` — function `PUT` บรรทัด 13

**รับค่า:** เหมือน POST แต่ไม่มี `account_number`

| บรรทัด | ทำอะไร |
|--------|--------|
| 14-18 | แปลง `params.id` เป็น number ตรวจว่าถูกต้อง |
| 46-48 | ถ้ามี `game_ids` ลบ AccountGame เดิมก่อน แล้วสร้างใหม่ |
| 50-67 | `prisma.account.update()` อัพเดทข้อมูล |

### DELETE /api/admin/accounts/[id]
**ไฟล์:** `apps/admin/src/app/api/admin/accounts/[id]/route.ts` — function `DELETE` บรรทัด 80

```ts
await prisma.account.delete({ where: { id } })
```

AccountGame ถูกลบตาม `onDelete: Cascade` ใน schema อัตโนมัติ

---

## 10. API: Admin Games

### GET /api/admin/games
**ไฟล์:** `apps/admin/src/app/api/admin/games/route.ts` — function `GET` บรรทัด 13

ดึงเกมทั้งหมด เรียงตาม id

### POST /api/admin/games
**ไฟล์:** `apps/admin/src/app/api/admin/games/route.ts` — function `POST` บรรทัด 24

**รับค่า:**
```json
{ "title": "God of War", "genre": "Action", "image_url": "https://..." }
```

| บรรทัด | ทำอะไร |
|--------|--------|
| 24-32 | parse + validate ด้วย `gameSchema` |
| 35-43 | `prisma.game.create()` สร้างเกม |
| 44-48 | ถ้า P2002 = title ซ้ำ → return 409 |

### DELETE /api/admin/games/[id]
**ไฟล์:** `apps/admin/src/app/api/admin/games/[id]/route.ts` — function `DELETE` บรรทัด 10

```ts
await prisma.game.delete({ where: { id } })
```

AccountGame ถูกลบตาม Cascade อัตโนมัติ

### GET /api/admin/games/search?q=xxx
**ไฟล์:** `apps/admin/src/app/api/admin/games/search/route.ts` — function `GET` บรรทัด 10

**รับค่า:** query param `q` (ต้องมีอย่างน้อย 2 ตัวอักษร)

```ts
// บรรทัด 17-24
const games = await prisma.game.findMany({
  where: { title: { contains: q } },  // ค้นหาชื่อที่มี q อยู่ในนั้น
  select: { id: true, title: true, image_url: true, genre: true },
  take: 20,                            // จำกัดผลลัพธ์ 20 รายการ
  orderBy: { title: 'asc' }
})
```

**ใช้ที่ไหน:** ช่อง autocomplete ตอนเพิ่มเกมให้ไอดีใน admin

---

## 11. API: Admin Prices

### GET /api/admin/prices
**ไฟล์:** `apps/admin/src/app/api/admin/prices/route.ts` — function `GET` บรรทัด 10

ดึงราคาทั้งหมด (รวมที่ปิดใช้งาน ต่างจาก customer ที่ดึงเฉพาะ active)

### PUT /api/admin/prices/[id]
**ไฟล์:** `apps/admin/src/app/api/admin/prices/[id]/route.ts` — function `PUT` บรรทัด 13

**รับค่า:**
```json
{ "price": 400, "duration_days": 30, "description": "ราคาใหม่", "is_active": true }
```

validate ด้วย `priceUpdateSchema` — `price` ต้องมากกว่า 0

---

## 12. API: Admin Settings

### GET /api/admin/settings
**ไฟล์:** `apps/admin/src/app/api/admin/settings/route.ts` — function `GET` บรรทัด 10

ดึง settings ทั้งหมด (line_url, facebook_url, contact_url ฯลฯ)

### PUT /api/admin/settings/[key]
**ไฟล์:** `apps/admin/src/app/api/admin/settings/[key]/route.ts` — function `PUT` บรรทัด 13

**รับค่า:**
```json
{ "value": "https://line.me/ti/p/xxx" }
```

```ts
// บรรทัด 24: ถ้าส่ง value เป็น null หรือไม่ส่งมา จะล้างค่า
const value = body?.value ?? null

// บรรทัด 27-30: อัพเดทด้วย setting_key (ไม่ใช่ id)
await prisma.setting.update({
  where: { setting_key: params.key },
  data: { setting_value: value }
})
```

---

## 13. API: Admin Users

### GET /api/admin/users
**ไฟล์:** `apps/admin/src/app/api/admin/users/route.ts` — function `GET` บรรทัด 12

```ts
// บรรทัด 14-17: ดึงเฉพาะ field ที่จำเป็น ไม่ดึง password_hash
select: { id: true, username: true, role: true, created_at: true }
```

### POST /api/admin/users
**ไฟล์:** `apps/admin/src/app/api/admin/users/route.ts` — function `POST` บรรทัด 26

**รับค่า:**
```json
{ "username": "staff1", "password": "pass123", "role": "user" }
```

```ts
// บรรทัด 44: hash password ก่อนบันทึก ไม่เก็บ plain text
const password_hash = await bcrypt.hash(password, 10)
```

### PUT /api/admin/users/[id]
**ไฟล์:** `apps/admin/src/app/api/admin/users/[id]/route.ts` — function `PUT` บรรทัด 13

**รับค่า:** `{ "password": "newpass", "role": "super_admin" }` (ส่งแค่ field ที่ต้องการแก้)

```ts
// บรรทัด 24-30: สร้าง updateData เฉพาะ field ที่ส่งมา
const updateData: any = {}
if (body.password) {
  updateData.password_hash = await bcrypt.hash(body.password, 10)
}
if (body.role) {
  updateData.role = body.role
}
```

### DELETE /api/admin/users/[id]
**ไฟล์:** `apps/admin/src/app/api/admin/users/[id]/route.ts` — function `DELETE` บรรทัด 46

---

## 14. ตารางสรุป API

| Method | URL | ไฟล์ | บรรทัด | ทำอะไร |
|--------|-----|------|--------|--------|
| POST | /api/admin/auth | admin/auth/route.ts | 22 | login รับ token |
| GET | /api/accounts | customer/accounts/route.ts | 16 | ดึงไอดีทั้งหมด (ลูกค้า) |
| GET | /api/prices | customer/prices/route.ts | 11 | ดึงราคาเช่า (ลูกค้า) |
| GET | /api/settings/contact | customer/settings/contact/route.ts | 13 | ดึง URL ติดต่อ |
| GET | /api/admin/accounts | admin/accounts/route.ts | 13 | ดึงไอดีทั้งหมด (admin) |
| POST | /api/admin/accounts | admin/accounts/route.ts | 52 | สร้างไอดีใหม่ |
| PUT | /api/admin/accounts/[id] | admin/accounts/[id]/route.ts | 13 | แก้ไขไอดี |
| DELETE | /api/admin/accounts/[id] | admin/accounts/[id]/route.ts | 80 | ลบไอดี |
| GET | /api/admin/games | admin/games/route.ts | 13 | ดึงเกมทั้งหมด |
| POST | /api/admin/games | admin/games/route.ts | 24 | เพิ่มเกมใหม่ |
| DELETE | /api/admin/games/[id] | admin/games/[id]/route.ts | 10 | ลบเกม |
| GET | /api/admin/games/search | admin/games/search/route.ts | 10 | ค้นหาเกม autocomplete |
| GET | /api/admin/prices | admin/prices/route.ts | 10 | ดึงราคาทั้งหมด |
| PUT | /api/admin/prices/[id] | admin/prices/[id]/route.ts | 13 | แก้ราคา |
| GET | /api/admin/settings | admin/settings/route.ts | 10 | ดึง settings |
| PUT | /api/admin/settings/[key] | admin/settings/[key]/route.ts | 13 | แก้ setting |
| GET | /api/admin/users | admin/users/route.ts | 12 | ดึง admin users |
| POST | /api/admin/users | admin/users/route.ts | 26 | สร้าง admin user |
| PUT | /api/admin/users/[id] | admin/users/[id]/route.ts | 13 | แก้ user |
| DELETE | /api/admin/users/[id] | admin/users/[id]/route.ts | 46 | ลบ user |

---

## คำถามที่อาจารย์ถามบ่อย

**Q: ระบบ login ทำงานยังไง?**
1. หน้า login ส่ง POST `/api/admin/auth` พร้อม `{ username, password }`
2. API ค้นหา user ใน DB → เปรียบ password ด้วย bcrypt
3. ถ้าถูก → สร้าง JWT token → browser เก็บใน cookie `admin_token`
4. ทุก request ไป `/dashboard` หรือ `/api/admin` → middleware ตรวจ cookie นั้น

**Q: ถ้าไม่ login แล้วเข้า /dashboard จะเกิดอะไร?**
middleware.ts บรรทัด 33-36 จะ redirect ไป `/login` อัตโนมัติ

**Q: password เก็บยังไงใน database?**
เก็บเป็น bcrypt hash ใน column `password_hash` ไม่เก็บ plain text เลย
ดูได้ที่ `packages/shared/prisma/schema.prisma` model AdminUser

**Q: API ตรวจ input ยังไงก่อนบันทึก DB?**
ใช้ Zod schema ใน `packages/shared/src/validators.ts`
ถ้า validate ไม่ผ่าน return 400 Bad Request ทันที ไม่ถึง database

**Q: ลบไอดีแล้วเกมหายไปด้วยไหม?**
ไม่หาย — ลบแค่ AccountGame (ความสัมพันธ์) ไม่ลบ Game
เพราะ `onDelete: Cascade` อยู่ที่ AccountGame ไม่ใช่ Game

**Q: `export const runtime = 'nodejs'` คืออะไร?**
บอก Next.js ให้รัน route นี้บน Node.js runtime (ไม่ใช่ Edge)
จำเป็นเพราะ Prisma ต้องการ Node.js ไม่รองรับ Edge Runtime
