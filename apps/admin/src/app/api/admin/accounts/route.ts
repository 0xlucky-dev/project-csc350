// GET /api/admin/accounts — list ทั้งหมด
// POST /api/admin/accounts — สร้างใหม่

import { NextRequest, NextResponse } from 'next/server'
import { prisma, accountCreateSchema } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      include: { accountGames: { include: { game: true } } },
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
      game_count: acc.accountGames.length,
      games: acc.accountGames.map((ag) => ({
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
        accountGames: game_ids?.length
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
