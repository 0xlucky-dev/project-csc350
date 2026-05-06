// src/app/api/admin/settings/[key]/route.ts
// PUT /api/admin/settings/[key] — แก้ไขค่า setting
// บอล ดูแลไฟล์นี้

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const value = body?.value ?? null

  try {
    await prisma.setting.update({
      where: { setting_key: params.key },
      data: { setting_value: value }
    })
    return NextResponse.json({ success: true, data: { key: params.key } })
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
