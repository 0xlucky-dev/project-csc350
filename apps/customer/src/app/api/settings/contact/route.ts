// GET /api/settings/contact
// ดึง URL ติดต่อร้าน (line, facebook)

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'
import type { ApiSuccess, ApiError, ContactSettings } from '@game-rental/shared'

export const runtime = 'nodejs'

// GET /api/settings/contact
export async function GET(): Promise<NextResponse<ApiSuccess<ContactSettings> | ApiError>> {
  try {
    const rows = await prisma.setting.findMany({
      where: {
        settingKey: { in: ['contact_url', 'line_url', 'facebook_url'] },
      },
    })

    // แปลง array → object เพื่อ lookup ง่าย
    const map: Record<string, string | null> = {}
    for (const row of rows) {
      map[row.settingKey] = row.settingValue
    }

    const data: ContactSettings = {
      contact_url: map['contact_url'] ?? null,
      line_url: map['line_url'] ?? null,
      facebook_url: map['facebook_url'] ?? null,
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/settings/contact]', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
