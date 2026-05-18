// PUT /api/admin/users/[id] — แก้ password หรือ role
// DELETE /api/admin/users/[id] — ลบ user (super_admin เท่านั้น ลบตัวเองไม่ได้)

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@game-rental/shared'
import { verifyToken } from '@/lib/jwt'

export const runtime = 'nodejs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = request.cookies.get('admin_token')?.value ?? ''
  const payload = await verifyToken(token)
  if (!payload) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'กรุณาเข้าสู่ระบบ' } },
      { status: 401 }
    )
  }

  const targetId = Number(params.id)
  const isSelf = payload.sub === targetId
  const isSuperAdmin = payload.role === 'super_admin'

  // user ธรรมดาแก้ได้แค่ตัวเอง
  if (!isSuperAdmin && !isSelf) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่มีสิทธิ์' } },
      { status: 403 }
    )
  }

  let body: any
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const data: Record<string, any> = {}
  if (body.password) {
    data.passwordHash = await bcrypt.hash(body.password, 10)
  }
  if (body.role && isSuperAdmin) {
    if (!['admin', 'super_admin'].includes(body.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'role ต้องเป็น admin หรือ super_admin' } },
        { status: 400 }
      )
    }
    data.role = body.role
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ไม่มีข้อมูลที่ต้องอัพเดท' } },
      { status: 400 }
    )
  }

  try {
    await prisma.adminUser.update({ where: { id: targetId }, data })
    return NextResponse.json({ success: true })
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
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = request.cookies.get('admin_token')?.value ?? ''
  const payload = await verifyToken(token)
  if (!payload || payload.role !== 'super_admin') {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่มีสิทธิ์' } },
      { status: 403 }
    )
  }

  const targetId = Number(params.id)

  // ลบตัวเองไม่ได้
  if (payload.sub === targetId) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่สามารถลบบัญชีตัวเองได้' } },
      { status: 400 }
    )
  }

  try {
    await prisma.adminUser.delete({ where: { id: targetId } })
    return NextResponse.json({ success: true })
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
