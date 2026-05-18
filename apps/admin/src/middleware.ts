// apps/admin/src/middleware.ts
// ดัก request ก่อนเข้า dashboard และ api admin — เช็ค jwt

import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/jwt'

// บอก Next.js ว่า middleware นี้ทำงานกับ path ไหนบ้าง
export const config = {
  matcher: ['/dashboard/:path*', '/api/admin/:path*'],
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // login endpoint ไม่ต้องเช็ค token
  if (pathname === '/api/admin/auth/login') {
    return NextResponse.next()
  }

  // ดึง token จาก Authorization header ก่อน ถ้าไม่มีค่อยดูใน cookie
  const authHeader = request.headers.get('authorization') ?? ''
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
  const cookieToken = request.cookies.get('admin_token')?.value ?? null
  const token = bearerToken ?? cookieToken

  const isApiRoute = pathname.startsWith('/api/')

  // ไม่มี token เลย
  if (!token) {
    return isApiRoute
      ? NextResponse.json(
          { success: false, error: { code: 'UNAUTHORIZED', message: 'กรุณาเข้าสู่ระบบ' } },
          { status: 401 }
        )
      : NextResponse.redirect(new URL('/login', request.url))
  }

  // มี token แต่ verify ไม่ผ่าน (ผิด หรือหมดอายุ)
  const payload = await verifyToken(token)
  if (!payload) {
    return isApiRoute
      ? NextResponse.json(
          { success: false, error: { code: 'UNAUTHORIZED', message: 'Token ไม่ถูกต้องหรือหมดอายุ' } },
          { status: 401 }
        )
      : NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}
