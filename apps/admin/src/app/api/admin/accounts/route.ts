// src/app/api/admin/accounts/route.ts
// GET /api/admin/accounts — ดึงรายการไอดีทั้งหมด (สำหรับ admin)
// POST /api/admin/accounts — สร้างไอดีใหม่
// บอล ดูแลไฟล์นี้

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { accountSchema } from '@/validators'

export const runtime = 'nodejs'

// GET — ดึงทุก account พร้อม games
export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      include: {
        games: { include: { game: true } }
      },
      orderBy: { id: 'asc' }
    })

    const data = accounts.map(acc => ({
      id: acc.id,
      account_number: acc.account_number,
      notes: acc.notes,
      price_ps5_own: acc.price_ps5_own,
      price_ps5_shop: acc.price_ps5_shop,
      price_ps4: acc.price_ps4,
      status_ps5_own: acc.status_ps5_own,
      status_ps5_shop: acc.status_ps5_shop,
      status_ps4: acc.status_ps4,
      rented_until_ps5_own: acc.rented_until_ps5_own?.toISOString() ?? null,
      rented_until_ps5_shop: acc.rented_until_ps5_shop?.toISOString() ?? null,
      rented_until_ps4: acc.rented_until_ps4?.toISOString() ?? null,
      game_count: acc.games.length,
      games: acc.games.map(ag => ({
        id: ag.game.id,
        title: ag.game.title,
        image_url: ag.game.image_url,
        genre: ag.game.genre,
      }))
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

// POST — สร้าง account ใหม่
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

  const parsed = accountSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ข้อมูลไม่ถูกต้อง', fields: parsed.error.flatten().fieldErrors } },
      { status: 400 }
    )
  }

  const { account_number, notes, game_ids, price_ps5_own, price_ps5_shop, price_ps4,
    status_ps5_own, status_ps5_shop, status_ps4,
    rented_until_ps5_own, rented_until_ps5_shop, rented_until_ps4 } = parsed.data

  try {
    const account = await prisma.account.create({
      data: {
        account_number,
        notes: notes ?? null,
        price_ps5_own: price_ps5_own ?? null,
        price_ps5_shop: price_ps5_shop ?? null,
        price_ps4: price_ps4 ?? null,
        status_ps5_own: status_ps5_own ?? 'available',
        status_ps5_shop: status_ps5_shop ?? 'available',
        status_ps4: status_ps4 ?? 'available',
        rented_until_ps5_own: rented_until_ps5_own ? new Date(rented_until_ps5_own) : null,
        rented_until_ps5_shop: rented_until_ps5_shop ? new Date(rented_until_ps5_shop) : null,
        rented_until_ps4: rented_until_ps4 ? new Date(rented_until_ps4) : null,
        // สร้าง AccountGame records พร้อมกัน
        games: game_ids && game_ids.length > 0 ? {
          create: game_ids.map(gameId => ({ game_id: gameId }))
        } : undefined
      }
    })

    return NextResponse.json({ success: true, data: { id: account.id } }, { status: 201 })
  } catch (error: any) {
    // account_number ซ้ำ
    if (error?.code === 'P2002') {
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
