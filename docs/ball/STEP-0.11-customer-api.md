# Step 0.11 — เขียน Customer API Routes (3 ไฟล์)

**ทำโดย:** บอล  
**เวลาประมาณ:** 30–40 นาที

---

## ทำอะไรใน step นี้?

เขียน API routes 3 ตัวที่หน้าลูกค้าใช้ดึงข้อมูล:

| ไฟล์ | Endpoint | ดึงอะไร |
|------|----------|---------|
| `apps/customer/src/app/api/accounts/route.ts` | `GET /api/accounts` | ไอดีทั้งหมดพร้อมเกม |
| `apps/customer/src/app/api/prices/route.ts` | `GET /api/prices` | ราคาเช่าที่ active |
| `apps/customer/src/app/api/settings/contact/route.ts` | `GET /api/settings/contact` | URL ติดต่อร้าน |

**ต่างจาก csc350 ยังไง?**  
csc350 เขียน SQL string เอง เช่น `pool.execute('SELECT * FROM accounts')` โปรเจคนี้ใช้ Prisma แทน เช่น `prisma.account.findMany()` — TypeScript รู้จัก field ทุกตัว ไม่ต้องเดา

---

## ความรู้ที่ต้องมีก่อน — Prisma Query เบื้องต้น

```ts
// ดึงทั้งหมด
prisma.account.findMany()

// ดึงพร้อม relation (join)
prisma.account.findMany({
  include: { games: true }
})

// กรองเงื่อนไข
prisma.rentalPrice.findMany({
  where: { isActive: true }
})
```

Prisma ใช้ camelCase เสมอ แม้ใน database จะเป็น snake_case เช่น:
- database: `account_number` → Prisma: `accountNumber`
- database: `is_active` → Prisma: `isActive`
- database: `rented_until_ps5_own` → Prisma: `rentedUntilPs5Own`

---

## ไฟล์ที่ 1 — `GET /api/accounts`

**เปิดไฟล์:** `apps/customer/src/app/api/accounts/route.ts`

```ts
// GET /api/accounts
// ดึง accounts ทั้งหมดพร้อม games สำหรับหน้าลูกค้า

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'
import type { ApiSuccess, ApiError, Account } from '@game-rental/shared'

export const runtime = 'nodejs'
export const revalidate = 0  // ไม่ cache

// GET /api/accounts
export async function GET(): Promise<NextResponse<ApiSuccess<Account[]> | ApiError>> {
  try {
    const rows = await prisma.account.findMany({
      include: {
        games: {
          include: { game: true },  // AccountGame → Game
          orderBy: { addedAt: 'asc' },
        },
      },
      orderBy: { id: 'asc' },
    })

    // แปลง Prisma result → Account type ที่ frontend ใช้
    const data: Account[] = rows.map((acc) => ({
      id: acc.id,
      account_number: acc.accountNumber,
      account_name: acc.accountName,
      status: acc.status as 'available' | 'rented',  // legacy field
      rented_until: acc.rentedUntil?.toISOString().split('T')[0] ?? null,  // legacy field
      notes: acc.notes,
      price_ps5_own: acc.pricePs5Own,
      price_ps5_shop: acc.pricePs5Shop,
      price_ps4: acc.pricePs4,
      status_ps5_own: acc.statusPs5Own as 'available' | 'rented',
      status_ps5_shop: acc.statusPs5Shop as 'available' | 'rented',
      status_ps4: acc.statusPs4 as 'available' | 'rented',
      rented_until_ps5_own: acc.rentedUntilPs5Own?.toISOString() ?? null,
      rented_until_ps5_shop: acc.rentedUntilPs5Shop?.toISOString() ?? null,
      rented_until_ps4: acc.rentedUntilPs4?.toISOString() ?? null,
      games: acc.games.map((ag) => ({
        id: ag.game.id,
        title: ag.game.title,
        title_en: ag.game.titleEn,
        image_url: ag.game.imageUrl,
        thumbnail_url: ag.game.thumbnailUrl,
        playstation_url: ag.game.playstationUrl,
        genre: ag.game.genre,
      })),
    }))

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/accounts]', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
```

**อธิบายส่วนสำคัญ:**

`include: { games: { include: { game: true } } }` — AccountGame เป็น junction table เชื่อม Account กับ Game ต้อง include 2 ชั้น: AccountGame ก่อน แล้วค่อย Game ข้างใน

`acc.rentedUntilPs5Own?.toISOString() ?? null` — Prisma คืน `Date | null` แต่ frontend ต้องการ `string | null` ใช้ `.toISOString()` แปลง ถ้าเป็น null ใช้ `??` คืน null แทน

`as 'available' | 'rented'` — Prisma คืน `string` แต่ type ของเราแคบกว่า ต้อง cast

`revalidate = 0` — บอก Next.js ไม่ต้อง cache response นี้ เพราะข้อมูลเปลี่ยนบ่อย

---

## ไฟล์ที่ 2 — `GET /api/prices`

**เปิดไฟล์:** `apps/customer/src/app/api/prices/route.ts`

```ts
// GET /api/prices
// ดึงราคาเช่าที่ is_active = true

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'
import type { ApiSuccess, ApiError, RentalPrice } from '@game-rental/shared'

export const runtime = 'nodejs'

// GET /api/prices
export async function GET(): Promise<NextResponse<ApiSuccess<RentalPrice[]> | ApiError>> {
  try {
    const rows = await prisma.rentalPrice.findMany({
      where: { isActive: true },
      orderBy: { id: 'asc' },
    })

    const data: RentalPrice[] = rows.map((row) => ({
      id: row.id,
      rental_type: row.rentalType as 'ps5_own' | 'ps5_shop' | 'ps4',
      price: row.price,
      duration_days: row.durationDays,
      description: row.description,
      is_active: row.isActive,
    }))

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/prices]', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
```

**อธิบายส่วนสำคัญ:**

`where: { isActive: true }` — กรองเฉพาะราคาที่เปิดใช้งาน (เหมือน `WHERE is_active = 1` ใน SQL)

`row.rentalType as 'ps5_own' | 'ps5_shop' | 'ps4'` — Prisma คืน `string` ต้อง cast เป็น RentalType

---

## ไฟล์ที่ 3 — `GET /api/settings/contact`

**เปิดไฟล์:** `apps/customer/src/app/api/settings/contact/route.ts`

```ts
// GET /api/settings/contact
// ดึง URL ติดต่อร้าน (line, facebook)

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'
import type { ApiSuccess, ApiError, ContactSettings } from '@game-rental/shared'

export const runtime = 'nodejs'

// GET /api/settings/contact
export async function GET(): Promise<NextResponse<ApiSuccess<ContactSettings> | ApiError>> {
  try {
    const rows = await prisma.setting.findMany({
      where: {
        settingKey: { in: ['contact_url', 'line_url', 'facebook_url'] },
      },
    })

    // แปลง array → object เพื่อ lookup ง่าย
    const map: Record<string, string | null> = {}
    for (const row of rows) {
      map[row.settingKey] = row.settingValue
    }

    const data: ContactSettings = {
      contact_url: map['contact_url'] ?? null,
      line_url: map['line_url'] ?? null,
      facebook_url: map['facebook_url'] ?? null,
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/settings/contact]', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
```

**อธิบายส่วนสำคัญ:**

`settingKey: { in: ['contact_url', 'line_url', 'facebook_url'] }` — ดึงเฉพาะ 3 rows ที่ต้องการ เหมือน `WHERE setting_key IN (...)` ใน SQL

`for (const row of rows) { map[row.settingKey] = row.settingValue }` — แปลง array เป็น object เพื่อ lookup ด้วย key ได้ง่าย เช่น `map['line_url']`

`map['contact_url'] ?? null` — ถ้า key นั้นไม่มีใน database จะเป็น `undefined` ใช้ `??` แปลงเป็น `null` แทน

---

## ตรวจสอบว่าถูกต้อง

```bash
cd C:\Users\Lucky\Desktop\350\apps\customer
npx tsc --noEmit
```

**ถ้าเจอ error แบบนี้:**
```
Cannot find module '@game-rental/shared'
Property 'account' does not exist on type 'PrismaClient'
```
ยังไม่ต้องตกใจ — เป็นเพราะ Prisma ยังไม่ได้ generate (รอไผ่เขียน schema ใน step 1B.1 ก่อน) ข้าม error นี้ไปก่อนได้

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.11 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.12 — Admin API routes**
