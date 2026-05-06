// src/app/api/admin/users/route.ts
// GET /api/admin/users — ดึงรายการ admin users
// POST /api/admin/users — สร้าง admin user ใหม่
// บอล ดูแลไฟล์นี้

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const users = await prisma.adminUser.findMany({
      select: { id: true, username: true, role: true, created_at: true },
      orderBy: { id: 'asc' }
    })
    return NextResponse.json({ success: true, data: users })
  } catch (error) {
    console.error('[GET /api/admin/users]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  let body: any
  try {
    body = await request.json()
  } catch {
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

  try {
    const password_hash = await bcrypt.hash(password, 10)
    const user = await prisma.adminUser.create({
      data: { username, password_hash, role: role ?? 'user' }
    })
    return NextResponse.json({ success: true, data: { id: user.id } }, { status: 201 })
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
