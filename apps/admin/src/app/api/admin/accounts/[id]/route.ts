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
          accountGames: {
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
