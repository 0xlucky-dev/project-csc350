# Step 0.12 — เขียน Admin API Routes (11 ไฟล์)

**ทำโดย:** บอล  
**เวลาประมาณ:** 60–90 นาที

---

## ทำอะไรใน step นี้?

เขียน API routes ทั้งหมดของ admin ครอบคลุม CRUD ทุก resource:

| ไฟล์ | Methods |
|------|---------|
| `api/admin/auth/login/route.ts` | POST |
| `api/admin/accounts/route.ts` | GET, POST |
| `api/admin/accounts/[id]/route.ts` | PUT, DELETE |
| `api/admin/games/route.ts` | GET, POST |
| `api/admin/games/[id]/route.ts` | DELETE |
| `api/admin/games/search/route.ts` | GET |
| `api/admin/prices/route.ts` | GET |
| `api/admin/prices/[id]/route.ts` | PUT |
| `api/admin/settings/route.ts` | GET |
| `api/admin/settings/[key]/route.ts` | PUT |
| `api/admin/users/route.ts` | GET, POST |
| `api/admin/users/[id]/route.ts` | PUT, DELETE |

ทุกไฟล์อยู่ใน `apps/admin/src/app/`

---

## Pattern ที่ใช้ซ้ำทุก route

ทุก route มีโครงสร้างเดียวกัน 3 ขั้น:

```
1. parse body → ถ้า JSON ผิด return 400
2. validate ด้วย Zod → ถ้าผิด return 400
3. query Prisma → ถ้า error return 500
```

---

## ไฟล์ที่ 1 — `POST /api/admin/auth/login`

**เปิดไฟล์:** `api/admin/auth/login/route.ts`

```ts
// POST /api/admin/auth/login
// รับ username/password คืน JWT token

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma, loginSchema } from '@game-rental/shared'
import { signToken } from '@/lib/jwt'

export const runtime = 'nodejs'

// response สำหรับ username/password ผิด — ใช้ตัวเดียวกันเพื่อไม่บอกว่าผิดตรงไหน
const INVALID = NextResponse.json(
  { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' } },
  { status: 401 }
)

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณากรอกข้อมูลให้ครบ' } },
      { status: 400 }
    )
  }

  const { username, password } = parsed.data

  const user = await prisma.adminUser.findUnique({ where: { username } })
  if (!user || !user.isActive) return INVALID

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return INVALID

  const token = await signToken({
    sub: user.id,
    username: user.username,
    role: user.role as 'admin' | 'super_admin',
  })

  // อัพเดท lastLogin แบบ fire-and-forget ไม่ fail ถ้า error
  prisma.adminUser.update({ where: { id: user.id }, data: { lastLogin: new Date() } })
    .catch(() => {})

  return NextResponse.json({ success: true, token })
}
```

---

## ไฟล์ที่ 2 — `GET + POST /api/admin/accounts`

**เปิดไฟล์:** `api/admin/accounts/route.ts`

```ts
// GET /api/admin/accounts — list ทั้งหมด
// POST /api/admin/accounts — สร้างใหม่

import { NextRequest, NextResponse } from 'next/server'
import { prisma, accountCreateSchema } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      include: { games: { include: { game: true } } },
      orderBy: { id: 'asc' },
    })

    const data = accounts.map((acc) => ({
      id: acc.id,
      account_number: acc.accountNumber,
      account_name: acc.accountName,
      notes: acc.notes,
      price_ps5_own: acc.pricePs5Own,
      price_ps5_shop: acc.pricePs5Shop,
      price_ps4: acc.pricePs4,
      status_ps5_own: acc.statusPs5Own,
      status_ps5_shop: acc.statusPs5Shop,
      status_ps4: acc.statusPs4,
      rented_until_ps5_own: acc.rentedUntilPs5Own?.toISOString() ?? null,
      rented_until_ps5_shop: acc.rentedUntilPs5Shop?.toISOString() ?? null,
      rented_until_ps4: acc.rentedUntilPs4?.toISOString() ?? null,
      game_count: acc.games.length,
      games: acc.games.map((ag) => ({
        id: ag.game.id,
        title: ag.game.title,
        image_url: ag.game.imageUrl,
        genre: ag.game.genre,
      })),
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/accounts]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  let body: unknown
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const parsed = accountCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ข้อมูลไม่ถูกต้อง', fields: parsed.error.flatten().fieldErrors } },
      { status: 400 }
    )
  }

  const { account_number, account_name, notes, game_ids,
    price_ps5_own, price_ps5_shop, price_ps4,
    status_ps5_own, status_ps5_shop, status_ps4,
    rented_until_ps5_own, rented_until_ps5_shop, rented_until_ps4 } = parsed.data

  try {
    const account = await prisma.account.create({
      data: {
        accountNumber: account_number,
        accountName: account_name ?? null,
        notes: notes ?? null,
        pricePs5Own: price_ps5_own ?? null,
        pricePs5Shop: price_ps5_shop ?? null,
        pricePs4: price_ps4 ?? null,
        statusPs5Own: status_ps5_own ?? 'available',
        statusPs5Shop: status_ps5_shop ?? 'available',
        statusPs4: status_ps4 ?? 'available',
        rentedUntilPs5Own: rented_until_ps5_own ? new Date(rented_until_ps5_own) : null,
        rentedUntilPs5Shop: rented_until_ps5_shop ? new Date(rented_until_ps5_shop) : null,
        rentedUntilPs4: rented_until_ps4 ? new Date(rented_until_ps4) : null,
        games: game_ids?.length
          ? { create: game_ids.map((gameId) => ({ gameId })) }
          : undefined,
      },
    })
    return NextResponse.json({ success: true, data: { id: account.id } }, { status: 201 })
  } catch (error: any) {
    if (error?.code === 'P2002') {  // Prisma unique constraint
      return NextResponse.json(
        { success: false, error: { code: 'DUPLICATE', message: 'หมายเลขไอดีนี้มีอยู่แล้ว' } },
        { status: 409 }
      )
    }
    console.error('[POST /api/admin/accounts]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 3 — `PUT + DELETE /api/admin/accounts/[id]`

**เปิดไฟล์:** `api/admin/accounts/[id]/route.ts`

```ts
// PUT /api/admin/accounts/[id] — แก้ไข
// DELETE /api/admin/accounts/[id] — ลบ

import { NextRequest, NextResponse } from 'next/server'
import { prisma, accountUpdateSchema } from '@game-rental/shared'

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

  let body: unknown
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const parsed = accountUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ข้อมูลไม่ถูกต้อง', fields: parsed.error.flatten().fieldErrors } },
      { status: 400 }
    )
  }

  const { account_name, notes, game_ids,
    price_ps5_own, price_ps5_shop, price_ps4,
    status_ps5_own, status_ps5_shop, status_ps4,
    rented_until_ps5_own, rented_until_ps5_shop, rented_until_ps4 } = parsed.data

  try {
    await prisma.account.update({
      where: { id },
      data: {
        accountName: account_name ?? null,
        notes: notes ?? null,
        pricePs5Own: price_ps5_own ?? null,
        pricePs5Shop: price_ps5_shop ?? null,
        pricePs4: price_ps4 ?? null,
        statusPs5Own: status_ps5_own ?? 'available',
        statusPs5Shop: status_ps5_shop ?? 'available',
        statusPs4: status_ps4 ?? 'available',
        rentedUntilPs5Own: rented_until_ps5_own ? new Date(rented_until_ps5_own) : null,
        rentedUntilPs5Shop: rented_until_ps5_shop ? new Date(rented_until_ps5_shop) : null,
        rentedUntilPs4: rented_until_ps4 ? new Date(rented_until_ps4) : null,
        // ถ้าส่ง game_ids มา ให้ลบเก่าแล้วใส่ใหม่
        ...(game_ids !== undefined && {
          games: {
            deleteMany: {},
            create: game_ids.map((gameId) => ({ gameId })),
          },
        }),
      },
    })
    return NextResponse.json({ success: true, data: { id } })
  } catch (error: any) {
    if (error?.code === 'P2025') {  // Prisma record not found
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบไอดีนี้' } },
        { status: 404 }
      )
    }
    console.error('[PUT /api/admin/accounts/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_ID', message: 'ID ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  try {
    await prisma.account.delete({ where: { id } })
    return NextResponse.json({ success: true, data: { id } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบไอดีนี้' } },
        { status: 404 }
      )
    }
    console.error('[DELETE /api/admin/accounts/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 4 — `GET + POST /api/admin/games`

**เปิดไฟล์:** `api/admin/games/route.ts`

```ts
// GET /api/admin/games — list ทั้งหมด
// POST /api/admin/games — สร้างใหม่

import { NextRequest, NextResponse } from 'next/server'
import { prisma, gameSchema } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const games = await prisma.game.findMany({ orderBy: { id: 'asc' } })
    const data = games.map((g) => ({
      id: g.id,
      title: g.title,
      title_en: g.titleEn,
      image_url: g.imageUrl,
      thumbnail_url: g.thumbnailUrl,
      playstation_url: g.playstationUrl,
      genre: g.genre,
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/games]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  let body: unknown
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const parsed = gameSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ข้อมูลไม่ถูกต้อง', fields: parsed.error.flatten().fieldErrors } },
      { status: 400 }
    )
  }

  const { title, title_en, image_url, thumbnail_url, playstation_url, genre } = parsed.data

  try {
    // เช็ค duplicate ก่อน
    const existing = await prisma.game.findFirst({ where: { title } })
    if (existing) {
      return NextResponse.json(
        { success: false, error: { code: 'DUPLICATE', message: 'เกมนี้มีอยู่ในระบบแล้ว' } },
        { status: 409 }
      )
    }

    const game = await prisma.game.create({
      data: {
        title,
        titleEn: title_en ?? null,
        imageUrl: image_url ?? null,
        thumbnailUrl: thumbnail_url ?? null,
        playstationUrl: playstation_url ?? null,
        genre: genre ?? null,
      },
    })
    return NextResponse.json({ success: true, data: { id: game.id } }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/admin/games]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 5 — `DELETE /api/admin/games/[id]`

**เปิดไฟล์:** `api/admin/games/[id]/route.ts`

```ts
// DELETE /api/admin/games/[id]

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_ID', message: 'ID ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  try {
    await prisma.game.delete({ where: { id } })
    return NextResponse.json({ success: true, data: { id } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบเกมนี้' } },
        { status: 404 }
      )
    }
    console.error('[DELETE /api/admin/games/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 6 — `GET /api/admin/games/search`

**เปิดไฟล์:** `api/admin/games/search/route.ts`

```ts
// GET /api/admin/games/search?q=xxx — autocomplete ค้นหาเกม

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const q = new URL(request.url).searchParams.get('q') ?? ''

  if (q.length < 2) {
    return NextResponse.json({ success: true, data: [] })
  }

  try {
    const games = await prisma.game.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { titleEn: { contains: q } },
        ],
      },
      select: { id: true, title: true, imageUrl: true, genre: true },
      take: 20,
      orderBy: { title: 'asc' },
    })

    const data = games.map((g) => ({
      id: g.id,
      title: g.title,
      image_url: g.imageUrl,
      genre: g.genre,
    }))

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/games/search]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 7 — `GET /api/admin/prices`

**เปิดไฟล์:** `api/admin/prices/route.ts`

```ts
// GET /api/admin/prices — ดึงราคาทั้งหมด (รวม inactive)

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const rows = await prisma.rentalPrice.findMany({ orderBy: { id: 'asc' } })
    const data = rows.map((r) => ({
      id: r.id,
      rental_type: r.rentalType,
      price: r.price,
      duration_days: r.durationDays,
      description: r.description,
      is_active: r.isActive,
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/prices]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 8 — `PUT /api/admin/prices/[id]`

**เปิดไฟล์:** `api/admin/prices/[id]/route.ts`

```ts
// PUT /api/admin/prices/[id] — แก้ไขราคา

import { NextRequest, NextResponse } from 'next/server'
import { prisma, priceUpdateSchema } from '@game-rental/shared'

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

  let body: unknown
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const parsed = priceUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ข้อมูลไม่ถูกต้อง', fields: parsed.error.flatten().fieldErrors } },
      { status: 400 }
    )
  }

  const { price, duration_days, description, is_active } = parsed.data

  try {
    await prisma.rentalPrice.update({
      where: { id },
      data: { price, durationDays: duration_days, description: description ?? null, isActive: is_active },
    })
    return NextResponse.json({ success: true, data: { id } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบราคานี้' } },
        { status: 404 }
      )
    }
    console.error('[PUT /api/admin/prices/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 9 — `GET /api/admin/settings`

**เปิดไฟล์:** `api/admin/settings/route.ts`

```ts
// GET /api/admin/settings — ดึง settings ทั้งหมด

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const rows = await prisma.setting.findMany({ orderBy: { id: 'asc' } })
    const data = rows.map((r) => ({
      id: r.id,
      setting_key: r.settingKey,
      setting_value: r.settingValue,
      description: r.description,
      data_type: r.dataType,
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/settings]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 10 — `PUT /api/admin/settings/[key]`

**เปิดไฟล์:** `api/admin/settings/[key]/route.ts`

```ts
// PUT /api/admin/settings/[key] — แก้ไข setting

import { NextRequest, NextResponse } from 'next/server'
import { prisma, lineUrlSchema, facebookUrlSchema } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  const key = params.key

  let body: unknown
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const { value } = body as { value?: string | null }

  // validate URL format ถ้าเป็น line_url หรือ facebook_url
  if (value) {
    if (key === 'line_url') {
      const r = lineUrlSchema.safeParse(value)
      if (!r.success) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: r.error.errors[0]?.message ?? 'LINE URL ไม่ถูกต้อง',
              fields: { value: [r.error.errors[0]?.message ?? 'LINE URL ไม่ถูกต้อง'] },
            },
          },
          { status: 400 }
        )
      }
    }
    if (key === 'facebook_url') {
      const r = facebookUrlSchema.safeParse(value)
      if (!r.success) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: r.error.errors[0]?.message ?? 'Facebook URL ไม่ถูกต้อง',
              fields: { value: [r.error.errors[0]?.message ?? 'Facebook URL ไม่ถูกต้อง'] },
            },
          },
          { status: 400 }
        )
      }
    }
  }

  try {
    await prisma.setting.update({
      where: { settingKey: key },
      data: { settingValue: value ?? null },
    })
    return NextResponse.json({ success: true, data: { key } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบ setting นี้' } },
        { status: 404 }
      )
    }
    console.error('[PUT /api/admin/settings/[key]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 11 — `GET + POST /api/admin/users`

**เปิดไฟล์:** `api/admin/users/route.ts`

```ts
// GET /api/admin/users — list users (super_admin เท่านั้น)
// POST /api/admin/users — สร้าง user ใหม่ (super_admin เท่านั้น)

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@game-rental/shared'
import { verifyToken } from '@/lib/jwt'

export const runtime = 'nodejs'

// เช็คว่าเป็น super_admin ไหม
async function requireSuperAdmin(request: NextRequest) {
  const token = request.cookies.get('admin_token')?.value ?? ''
  const payload = await verifyToken(token)
  if (!payload || payload.role !== 'super_admin') return null
  return payload
}

export async function GET(request: NextRequest) {
  const payload = await requireSuperAdmin(request)
  if (!payload) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่มีสิทธิ์' } },
      { status: 403 }
    )
  }

  try {
    const users = await prisma.adminUser.findMany({
      select: { id: true, username: true, role: true, createdAt: true },
      orderBy: { id: 'asc' },
    })
    // map camelCase → snake_case ให้ตรงกับที่ Users page expect
    const data = users.map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role,
      created_at: u.createdAt.toISOString(),
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/users]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const payload = await requireSuperAdmin(request)
  if (!payload) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่มีสิทธิ์' } },
      { status: 403 }
    )
  }

  let body: any
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const { username, password, role } = body ?? {}
  if (!username || !password) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณากรอก username และ password' } },
      { status: 400 }
    )
  }

  try {
    const hash = await bcrypt.hash(password, 10)
    const user = await prisma.adminUser.create({
      data: { username, passwordHash: hash, role: role ?? 'user' },
    })
    return NextResponse.json(
      { success: true, data: { id: user.id, username: user.username, role: user.role } },
      { status: 201 }
    )
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: { code: 'DUPLICATE', message: 'username นี้มีอยู่แล้ว' } },
        { status: 409 }
      )
    }
    console.error('[POST /api/admin/users]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## ไฟล์ที่ 12 — `PUT + DELETE /api/admin/users/[id]`

**เปิดไฟล์:** `api/admin/users/[id]/route.ts`

```ts
// PUT /api/admin/users/[id] — แก้ password หรือ role
// DELETE /api/admin/users/[id] — ลบ user (super_admin เท่านั้น ลบตัวเองไม่ได้)

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@game-rental/shared'
import { verifyToken } from '@/lib/jwt'

export const runtime = 'nodejs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = request.cookies.get('admin_token')?.value ?? ''
  const payload = await verifyToken(token)
  if (!payload) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'กรุณาเข้าสู่ระบบ' } },
      { status: 401 }
    )
  }

  const targetId = Number(params.id)
  const isSelf = payload.sub === String(targetId)
  const isSuperAdmin = payload.role === 'super_admin'

  // user ธรรมดาแก้ได้แค่ตัวเอง
  if (!isSuperAdmin && !isSelf) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่มีสิทธิ์' } },
      { status: 403 }
    )
  }

  let body: any
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const data: Record<string, any> = {}
  if (body.password) {
    data.passwordHash = await bcrypt.hash(body.password, 10)
  }
  if (body.role && isSuperAdmin) {
    data.role = body.role
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ไม่มีข้อมูลที่ต้องอัพเดท' } },
      { status: 400 }
    )
  }

  try {
    await prisma.adminUser.update({ where: { id: targetId }, data })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบ user นี้' } },
        { status: 404 }
      )
    }
    console.error('[PUT /api/admin/users/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = request.cookies.get('admin_token')?.value ?? ''
  const payload = await verifyToken(token)
  if (!payload || payload.role !== 'super_admin') {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่มีสิทธิ์' } },
      { status: 403 }
    )
  }

  const targetId = Number(params.id)

  // ลบตัวเองไม่ได้
  if (payload.sub === String(targetId)) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่สามารถลบบัญชีตัวเองได้' } },
      { status: 400 }
    )
  }

  try {
    await prisma.adminUser.delete({ where: { id: targetId } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบ user นี้' } },
        { status: 404 }
      )
    }
    console.error('[DELETE /api/admin/users/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
```

---

## Prisma Error Codes ที่ใช้บ่อย

| Code | ความหมาย | ใช้ตอนไหน |
|------|----------|-----------|
| `P2002` | unique constraint violation | สร้าง record ที่มีอยู่แล้ว |
| `P2025` | record not found | update/delete record ที่ไม่มี |

---

## ตรวจสอบว่าถูกต้อง

```bash
cd C:\Users\Lucky\Desktop\350\apps\admin
npx tsc --noEmit
```

error เกี่ยวกับ `prisma.account`, `prisma.adminUser` ฯลฯ จะหายเองหลัง `prisma generate`

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.12 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.13 — สร้าง page.tsx โครงเปล่า**
