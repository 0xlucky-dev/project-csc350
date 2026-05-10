// apps/admin/src/lib/jwt.ts
// jwt สำหรับ admin

import { SignJWT, jwtVerify } from 'jose'

// ข้อมูลที่อยู่ใน token
export interface AdminJWTPayload {
  sub: string        // user id (string ตาม JWT standard)
  username: string
  role: 'user' | 'super_admin'
  iat: number        // เวลาสร้าง (unix)
  exp: number        // หมดอายุ (unix)
}

// secret key สำหรับเซ็น token — ดึงจาก .env
// อย่าลืมเปลี่ยนตอน production
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'game-rental-secret-change-in-production'
)

// เอาไว้ sign token ตอน login สำเร็จ
// iat/exp คำนวณเองไม่ต้องส่งมา
export async function signToken(
  payload: Omit<AdminJWTPayload, 'iat' | 'exp'>
): Promise<string> {
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + 86400  // 24 ชม.

  return new SignJWT({ ...payload, iat, exp })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(secret)
}

// verify token — คืน null ถ้า invalid หรือหมดอายุ
export async function verifyToken(token: string): Promise<AdminJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as AdminJWTPayload
  } catch {
    return null
  }
}
