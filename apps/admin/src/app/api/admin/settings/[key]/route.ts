// PUT /api/admin/settings/[key] — แก้ไข setting

import { NextRequest, NextResponse } from 'next/server'
import { prisma, lineUrlSchema, facebookUrlSchema } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  const key = params.key

  let body: unknown
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const { value } = body as { value?: string | null }

  // validate URL format ถ้าเป็น line_url หรือ facebook_url
  if (value) {
    if (key === 'line_url') {
      const r = lineUrlSchema.safeParse(value)
      if (!r.success) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: r.error.errors[0]?.message ?? 'LINE URL ไม่ถูกต้อง',
              fields: { value: [r.error.errors[0]?.message ?? 'LINE URL ไม่ถูกต้อง'] },
            },
          },
          { status: 400 }
        )
      }
    }
    if (key === 'facebook_url') {
      const r = facebookUrlSchema.safeParse(value)
      if (!r.success) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: r.error.errors[0]?.message ?? 'Facebook URL ไม่ถูกต้อง',
              fields: { value: [r.error.errors[0]?.message ?? 'Facebook URL ไม่ถูกต้อง'] },
            },
          },
          { status: 400 }
        )
      }
    }
  }

  try {
    await prisma.setting.update({
      where: { settingKey: key },
      data: { settingValue: value ?? null },
    })
    return NextResponse.json({ success: true, data: { key } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบ setting นี้' } },
        { status: 404 }
      )
    }
    console.error('[PUT /api/admin/settings/[key]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
