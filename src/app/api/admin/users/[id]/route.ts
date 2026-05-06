// src/app/api/admin/users/[id]/route.ts
// PUT /api/admin/users/[id] — แก้ไข admin user (password, role)
// DELETE /api/admin/users/[id] — ลบ admin user
// บอล ดูแลไฟล์นี้

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id)
  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const updateData: any = {}
  if (body.password) {
    updateData.password_hash = await bcrypt.hash(body.password, 10)
  }
  if (body.role) {
    updateData.role = body.role
  }

  try {
    await prisma.adminUser.update({ where: { id }, data: updateData })
    return NextResponse.json({ success: true, data: { id } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบ user นี้' } },
        { status: 404 }
      )
    }
    console.error('[PUT /api/admin/users/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id)
  try {
    await prisma.adminUser.delete({ where: { id } })
    return NextResponse.json({ success: true, data: { id } })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'ไม่พบ user นี้' } },
        { status: 404 }
      )
    }
    console.error('[DELETE /api/admin/users/[id]]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
