# Step 0.12b — เพิ่ม Admin API Routes (2 ไฟล์)

**ทำโดย:** บอล  
**เวลาประมาณ:** 15–20 นาที

---

## ทำอะไรใน step นี้?

เพิ่ม API routes 2 ตัวที่ใช้ในหน้า Accounts:

| ไฟล์ | Methods | ใช้ทำอะไร |
|------|---------|-----------|
| `api/admin/accounts/[id]/games/route.ts` | POST | เพิ่มเกมหลายตัวให้ไอดี |
| `api/admin/accounts/[id]/status/route.ts` | PUT | อัพเดทสถานะการเช่า |

---

## ไฟล์ที่ 1 — `POST /api/admin/accounts/[id]/games`

**เปิดไฟล์:** `api/admin/accounts/[id]/games/route.ts`

```ts
// POST /api/admin/accounts/[id]/games
// เพิ่มเกมหลายตัวให้ไอดี (bulk add)

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const accountId = Number(params.id)
  if (!Number.isInteger(accountId) || accountId <= 0) {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_ID', message: 'Account ID ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const { game_ids } = body ?? {}
  if (!Array.isArray(game_ids) || game_ids.length === 0) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณาระบุ game_ids' } },
      { status: 400 }
    )
  }

  const validIds = game_ids.filter((id: any) => Number.isInteger(id) && id > 0)
  if (validIds.length === 0) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'game_ids ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  try {
    // เพิ่มเกมทีละตัว ถ้ามีอยู่แล้วจะ skip (Prisma จะ throw error ถ้า duplicate)
    let added = 0
    for (const gameId of validIds) {
      try {
        await prisma.accountGame.create({
          data: { accountId, gameId },
        })
        added++
      } catch (err: any) {
        // P2002 = unique constraint violation (เกมนี้มีอยู่แล้ว) → skip
        if (err?.code !== 'P2002') throw err
      }
    }

    return NextResponse.json({ success: true, data: { added } })
  } catch (err) {
    console.error('[POST /api/admin/accounts/[id]/games]', err)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 2 — `PUT /api/admin/accounts/[id]/status`

**เปิดไฟล์:** `api/admin/accounts/[id]/status/route.ts`

**หมายเหตุ:** Route นี้ไม่จำเป็นต้องใช้ เพราะสามารถใช้ `PUT /api/admin/accounts/[id]` แทนได้ แต่ถ้าต้องการให้ตรงกับ csc350 100% ให้สร้างไฟล์นี้

```ts
// PUT /api/admin/accounts/[id]/status
// อัพเดทสถานะการเช่า (status + rented_until)

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_ID', message: 'ID ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const { rental_type, status, rented_until } = body ?? {}

  // rental_type = 'ps5_own' | 'ps5_shop' | 'ps4'
  if (!rental_type || !['ps5_own', 'ps5_shop', 'ps4'].includes(rental_type)) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณาระบุ rental_type' } },
      { status: 400 }
    )
  }

  if (!status || !['available', 'rented'].includes(status)) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณาระบุ status' } },
      { status: 400 }
    )
  }

  // ถ้า status = 'available' ให้ clear rented_until
  const rentedUntilValue = status === 'available' ? null : (rented_until ? new Date(rented_until) : null)

  try {
    const data: any = {}

    if (rental_type === 'ps5_own') {
      data.statusPs5Own = status
      data.rentedUntilPs5Own = rentedUntilValue
    } else if (rental_type === 'ps5_shop') {
      data.statusPs5Shop = status
      data.rentedUntilPs5Shop = rentedUntilValue
    } else if (rental_type === 'ps4') {
      data.statusPs4 = status
      data.rentedUntilPs4 = rentedUntilValue
    }

    await prisma.account.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: { id, status, rented_until: rentedUntilValue?.toISOString() ?? null } })
  } catch (err: any) {
    if (err?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบไอดีนี้' } },
        { status: 404 }
      )
    }
    console.error('[PUT /api/admin/accounts/[id]/status]', err)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## อธิบาย

**Route 1: POST /api/admin/accounts/[id]/games**
- รับ `{ game_ids: [1, 2, 3] }` แล้วเพิ่มเกมทั้งหมดให้ไอดี
- ถ้าเกมมีอยู่แล้วจะ skip (ไม่ error)
- คืน `{ success: true, data: { added: 2 } }` บอกว่าเพิ่มได้กี่เกม

**Route 2: PUT /api/admin/accounts/[id]/status**
- รับ `{ rental_type: 'ps5_own', status: 'rented', rented_until: '2025-02-01' }`
- อัพเดทสถานะการเช่าของ rental_type ที่ระบุ
- ถ้า status = 'available' จะ clear rented_until เป็น null

---

## ตรวจสอบว่าถูกต้อง

```bash
cd C:\Users\Lucky\Desktop\350\apps\admin
npx tsc --noEmit
```

ไม่มี error แสดงว่าถูกต้อง

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.12b เสร็จแล้ว" จะได้รับ docs step ถัดไป

