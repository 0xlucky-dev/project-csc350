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
