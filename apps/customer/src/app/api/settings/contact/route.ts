// src/app/api/settings/contact/route.ts
// GET /api/settings/contact — ดึง URL ติดต่อ (Line, Facebook)
// บอล ดูแลไฟล์นี้

import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import type { ApiSuccess, ApiError, ContactSettings } from '@/types'

export const runtime = 'nodejs'

export async function GET(): Promise<NextResponse<ApiSuccess<ContactSettings> | ApiError>> {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        setting_key: { in: ['contact_url', 'line_url', 'facebook_url'] }
      }
    })

    const map: Record<string, string | null> = {}
    settings.forEach(s => {
      map[s.setting_key] = s.setting_value
    })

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
