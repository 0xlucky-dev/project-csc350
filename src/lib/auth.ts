// src/lib/auth.ts
// ระบบ JWT สำหรับ admin login
// บอล ดูแลไฟล์นี้
//
// ใช้ library "jose" เพราะรองรับ Next.js Edge Runtime (middleware)

import { SignJWT, jwtVerify } from 'jose'

export interface AdminJWTPayload {
  sub: number
  username: string
  role: 'user' | 'super_admin'
  iat: number
  exp: number
}

// secret key สำหรับ sign token — ดึงจาก .env
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'game-rental-secret-change-in-production'
)

// สร้าง JWT token อายุ 24 ชั่วโมง
export async function signToken(
  payload: Omit<AdminJWTPayload, 'iat' | 'exp'>
): Promise<string> {
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + 86400 // 24 ชั่วโมง

  return new SignJWT({ ...payload, iat, exp })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(secret)
}

// ตรวจสอบ JWT token — คืน payload ถ้าถูกต้อง, null ถ้าไม่ถูกต้อง
export async function verifyToken(token: string): Promise<AdminJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as AdminJWTPayload
  } catch {
    return null
  }
}
