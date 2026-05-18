// GET /api/admin/settings — ดึง settings ทั้งหมด

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const rows = await prisma.setting.findMany({ orderBy: { id: 'asc' } })
    const data = rows.map((r) => ({
      id: r.id,
      setting_key: r.settingKey,
      setting_value: r.settingValue,
      description: r.description,
      data_type: r.dataType,
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/settings]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
