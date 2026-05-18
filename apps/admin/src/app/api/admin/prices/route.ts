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
