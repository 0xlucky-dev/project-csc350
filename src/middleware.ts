// src/middleware.ts
// ตรวจสอบ JWT ก่อนเข้าหน้า dashboard และ API admin
// บอล ดูแลไฟล์นี้
//
// ถ้าไม่มี token หรือ token ผิด:
//   - หน้าเว็บ → redirect ไป /login
//   - API → return 401 JSON

import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'

// กำหนดว่า middleware นี้ทำงานกับ path ไหนบ้าง
export const config = {
  matcher: ['/dashboard/:path*', '/api/admin/:path*'],
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ยกเว้น login endpoint — ไม่ต้องตรวจ token
  if (pathname === '/api/admin/auth') {
    return NextResponse.next()
  }

  // ดึง token จาก cookie หรือ Authorization header
  const cookieToken = request.cookies.get('admin_token')?.value ?? null
  const authHeader = request.headers.get('authorization') ?? ''
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
  const token = bearerToken ?? cookieToken

  const isApiRoute = pathname.startsWith('/api/')

  // ถ้าไม่มี token
  if (!token) {
    return isApiRoute
      ? NextResponse.json(
          { success: false, error: { code: 'UNAUTHORIZED', message: 'กรุณาเข้าสู่ระบบ' } },
          { status: 401 }
        )
      : NextResponse.redirect(new URL('/login', request.url))
  }

  // ตรวจสอบ token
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
