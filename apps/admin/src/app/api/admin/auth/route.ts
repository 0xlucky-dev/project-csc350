 po// src/app/api/admin/auth/route.ts
// POST /api/admin/auth — login admin รับ username/password คืน JWT token
// บอล ดูแลไฟล์นี้
//
// request body: { username: string, password: string }
// response: { success: true, token: string }

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { signToken } from '@/lib/auth'
import { loginSchema } from '@/validators'

export const runtime = 'nodejs'

// response เดียวกันสำหรับ username ผิดและ password ผิด (ป้องกัน enumeration)
const INVALID_RESPONSE = NextResponse.json(
  { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' } },
  { status: 401 }
)

export async function POST(request: NextRequest) {
  // 1. parse request body
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  // 2. validate ด้วย zod
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณากรอกข้อมูลให้ครบ' } },
      { status: 400 }
    )
  }

  const { username, password } = parsed.data

  // 3. หา user ใน database
  const user = await prisma.adminUser.findUnique({ where: { username } })
  if (!user || !user.is_active) return INVALID_RESPONSE

  // 4. ตรวจสอบ password
  const passwordMatch = await bcrypt.compare(password, user.password_hash)
  if (!passwordMatch) return INVALID_RESPONSE

  // 5. สร้าง JWT token
  const token = await signToken({
    sub: user.id,
    username: user.username,
    role: user.role as 'user' | 'super_admin',
  })

  // 6. อัพเดท last_login (ไม่ fail ถ้า error)
  prisma.adminUser.update({
    where: { id: user.id },
    data: { last_login: new Date() }
  }).catch(err => console.error('[auth] update last_login failed:', err))

  return NextResponse.json({ success: true, token })
}
