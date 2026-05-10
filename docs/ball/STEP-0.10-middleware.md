# Step 0.10 — เขียน `apps/admin/src/middleware.ts`

**ไฟล์ที่ต้องแก้:** `apps/admin/src/middleware.ts`  
**ทำโดย:** บอล  
**เวลาประมาณ:** 15–20 นาที

---

## ทำอะไรใน step นี้?

เขียน Next.js Middleware ที่คอย "ดักหน้าประตู" ก่อนที่ request จะเข้าถึงหน้า dashboard หรือ API admin

**ทำงานยังไง?**  
ทุก request ที่เข้า `/dashboard/*` หรือ `/api/admin/*` จะผ่าน middleware ก่อนเสมอ middleware จะเช็ค JWT token ใน cookie ถ้าไม่มีหรือ token ผิด:
- ถ้าเป็น **หน้าเว็บ** → redirect ไป `/login`
- ถ้าเป็น **API** → return JSON `{ success: false, error: { code: 'UNAUTHORIZED' } }` status 401

**ทำไมต้องแยก middleware ออกมา?**  
ถ้าเช็ค token ในแต่ละ API route เอง จะต้องเขียนโค้ดซ้ำทุก route middleware เขียนครั้งเดียวครอบทุก route

---

## เปิดไฟล์ที่ต้องแก้

```
apps/admin/src/middleware.ts
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — import และ config

**คัดลอกโค้ดนี้ลงไฟล์ (ต่อจาก comment header):**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/jwt'

// บอก Next.js ว่า middleware นี้ทำงานกับ path ไหนบ้าง
export const config = {
  matcher: ['/dashboard/:path*', '/api/admin/:path*'],
}
```

**อธิบาย:**

`NextRequest, NextResponse` — Next.js Edge Runtime version ของ Request/Response ใช้แทน Web API ปกติ

`verifyToken` — import จาก jwt.ts ที่เพิ่งเขียนใน step 0.9

`matcher` — array ของ path pattern ที่ middleware จะทำงาน
- `/dashboard/:path*` — ครอบคลุม `/dashboard`, `/dashboard/accounts`, `/dashboard/games` ฯลฯ
- `/api/admin/:path*` — ครอบคลุม `/api/admin/accounts`, `/api/admin/games` ฯลฯ

---

### ส่วนที่ 2 — ฟังก์ชั่น middleware หลัก

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```ts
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
```

**อธิบาย:**

`request.nextUrl.pathname` — path ของ request เช่น `/dashboard/accounts`

`NextResponse.next()` — บอกว่า "ผ่านได้ ไปต่อ" ไม่ทำอะไรเพิ่ม

`authHeader.slice(7)` — ตัด `"Bearer "` (7 ตัวอักษร) ออกจาก header เหลือแค่ token string

`request.cookies.get('admin_token')?.value` — อ่าน cookie ชื่อ `admin_token` ถ้าไม่มีจะเป็น `undefined` ใช้ `?.` ป้องกัน error

`bearerToken ?? cookieToken` — ใช้ Bearer token ก่อน ถ้าไม่มีค่อยใช้ cookie (API client ส่ง Bearer, browser ส่ง cookie)

`new URL('/login', request.url)` — สร้าง URL เต็มสำหรับ redirect เช่น `http://localhost:7001/login`

---

## ไฟล์สุดท้ายที่ควรได้

```ts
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
```

---

## ตรวจสอบว่าถูกต้อง

```bash
cd C:\Users\Lucky\Desktop\350\apps\admin
npx tsc --noEmit
```

ไม่มี error = ผ่าน

---

## หมายเหตุ — `sub` ใน jwt.ts

ใน step 0.9 เราเปลี่ยน `sub` จาก `number` เป็น `string` เพราะ `jose` กำหนดตาม JWT standard ดังนั้นตอนที่ login route สร้าง token (step ถัดไป) ต้องแปลง user id เป็น string ก่อน:

```ts
// ตอน signToken ต้องส่ง sub เป็น string
await signToken({
  sub: String(user.id),  // แปลง number → string
  username: user.username,
  role: user.role,
})
```

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.10 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.11 — Customer API routes**
