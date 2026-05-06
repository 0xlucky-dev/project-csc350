// src/app/api/admin/prices/route.ts
// GET /api/admin/prices — ดึงราคาเช่าทั้งหมด (admin)
// บอล ดูแลไฟล์นี้

import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const prices = await prisma.rentalPrice.findMany({ orderBy: { id: 'asc' } })
    const data = prices.map(p => ({
      ...p,
      is_active: p.is_active,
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
