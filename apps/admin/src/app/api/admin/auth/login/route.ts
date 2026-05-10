// รับ username/password คืน JWT token

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma, loginSchema } from '@game-rental/shared'
import { signToken } from '@/lib/jwt'

export const runtime = 'nodejs'

// response สำหรับ username/password ผิด — ใช้ตัวเดียวกันเพื่อไม่บอกว่าผิดตรงไหน
const INVALID = NextResponse.json(
  { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' } },
  { status: 401 }
)

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณากรอกข้อมูลให้ครบ' } },
      { status: 400 }
    )
  }

  const { username, password } = parsed.data

  const user = await prisma.adminUser.findUnique({ where: { username } })
  if (!user || !user.isActive) return INVALID

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return INVALID

  const token = await signToken({
    sub: String(user.id),  // sub ต้องเป็น string ตาม JWT standard
    username: user.username,
    role: user.role as 'user' | 'super_admin',
  })

  // อัพเดท lastLogin แบบ fire-and-forget ไม่ fail ถ้า error
  prisma.adminUser.update({ where: { id: user.id }, data: { lastLogin: new Date() } })
    .catch(() => {})

  return NextResponse.json({ success: true, token })
}