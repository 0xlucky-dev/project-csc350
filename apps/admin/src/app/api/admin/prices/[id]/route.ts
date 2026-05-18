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
