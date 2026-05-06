// src/app/api/admin/settings/route.ts
// GET /api/admin/settings — ดึง settings ทั้งหมด
// บอล ดูแลไฟล์นี้

import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const settings = await prisma.setting.findMany({ orderBy: { id: 'asc' } })
    return NextResponse.json({ success: true, data: settings })
  } catch (error) {
    console.error('[GET /api/admin/settings]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
