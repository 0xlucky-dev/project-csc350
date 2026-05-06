// src/app/api/admin/accounts/[id]/route.ts
// PUT /api/admin/accounts/[id] — แก้ไขข้อมูลไอดี
// DELETE /api/admin/accounts/[id] — ลบไอดี (games ถูกลบตาม cascade)
// บอล ดูแลไฟล์นี้

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { accountUpdateSchema } from '@/validators'

export const runtime = 'nodejs'

// PUT — แก้ไข account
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
  try {
    body = await request.json()
  } catch {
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

  const { notes, game_ids, price_ps5_own, price_ps5_shop, price_ps4,
    status_ps5_own, status_ps5_shop, status_ps4,
    rented_until_ps5_own, rented_until_ps5_shop, rented_until_ps4 } = parsed.data

  try {
    // ถ้ามี game_ids ให้ลบ games เดิมแล้วใส่ใหม่
    if (game_ids !== undefined) {
      await prisma.accountGame.deleteMany({ where: { account_id: id } })
    }

    await prisma.account.update({
      where: { id },
      data: {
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
        games: game_ids !== undefined && game_ids.length > 0 ? {
          create: game_ids.map(gameId => ({ game_id: gameId }))
        } : undefined
      }
    })

    return NextResponse.json({ success: true, data: { id } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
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

// DELETE — ลบ account (AccountGame ถูกลบตาม onDelete: Cascade)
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
