// src/app/api/prices/route.ts
// GET /api/prices — ดึงราคาเช่าที่ active (สำหรับหน้าลูกค้า)
// บอล ดูแลไฟล์นี้

import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import type { ApiSuccess, ApiError, RentalPrice } from '@/types'

export const runtime = 'nodejs'

export async function GET(): Promise<NextResponse<ApiSuccess<RentalPrice[]> | ApiError>> {
  try {
    const prices = await prisma.rentalPrice.findMany({
      where: { is_active: true },
      orderBy: { id: 'asc' }
    })

    const data: RentalPrice[] = prices.map(p => ({
      id: p.id,
      rental_type: p.rental_type as 'ps5_own' | 'ps5_shop' | 'ps4',
      price: p.price,
      duration_days: p.duration_days,
      description: p.description,
      is_active: p.is_active,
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
