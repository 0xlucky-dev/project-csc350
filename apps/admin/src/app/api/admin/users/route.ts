// GET /api/admin/users — list users (super_admin เท่านั้น)
// POST /api/admin/users — สร้าง user ใหม่ (super_admin เท่านั้น)

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@game-rental/shared'
import { verifyToken } from '@/lib/jwt'

export const runtime = 'nodejs'

// เช็คว่าเป็น super_admin ไหม
async function requireSuperAdmin(request: NextRequest) {
  const token = request.cookies.get('admin_token')?.value ?? ''
  const payload = await verifyToken(token)
  if (!payload || payload.role !== 'super_admin') return null
  return payload
}

export async function GET(request: NextRequest) {
  const payload = await requireSuperAdmin(request)
  if (!payload) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'ไม่มีสิทธิ์' } },
      { status: 403 }
    )
  }

  try {
    const users = await prisma.adminUser.findMany({
      select: { id: true, username: true, role: true, createdAt: true },
      orderBy: { id: 'asc' },
    })
    // map camelCase → snake_case ให้ตรงกับที่ Users page expect
    const data = users.map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role,
      created_at: u.createdAt.toISOString(),
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/users]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const payload = await requireSuperAdmin(request)
  if (!payload) {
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

  const { username, password, role } = body ?? {}
  if (!username || !password) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณากรอก username และ password' } },
      { status: 400 }
    )
  }

  if (role && !['admin', 'super_admin'].includes(role)) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'role ต้องเป็น admin หรือ super_admin' } },
      { status: 400 }
    )
  }

  try {
    const hash = await bcrypt.hash(password, 10)
    const user = await prisma.adminUser.create({
      data: { username, passwordHash: hash, role: role ?? 'admin' },
    })
    return NextResponse.json(
      { success: true, data: { id: user.id, username: user.username, role: user.role } },
      { status: 201 }
    )
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: { code: 'DUPLICATE', message: 'username นี้มีอยู่แล้ว' } },
        { status: 409 }
      )
    }
    console.error('[POST /api/admin/users]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
