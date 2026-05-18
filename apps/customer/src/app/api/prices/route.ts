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
