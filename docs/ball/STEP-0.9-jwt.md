# Step 0.9 — เขียน `apps/admin/src/lib/jwt.ts`

**ไฟล์ที่ต้องแก้:** `apps/admin/src/lib/jwt.ts`  
**ทำโดย:** บอล  
**เวลาประมาณ:** 15–20 นาที

---

## ทำอะไรใน step นี้?

เขียนฟังก์ชั่น 2 ตัวสำหรับระบบ login ของ admin:
- `signToken()` — สร้าง JWT token หลัง login สำเร็จ
- `verifyToken()` — ตรวจสอบ token ทุกครั้งที่เข้าหน้า dashboard

**JWT คืออะไร?**  
JSON Web Token — string ที่เข้ารหัสข้อมูล admin ไว้ เช่น id, username, role เมื่อ login สำเร็จ server สร้าง token นี้ให้ browser เก็บไว้ใน cookie ทุกครั้งที่ browser ส่ง request มา server จะอ่าน token เพื่อรู้ว่าใครส่งมา

**ทำไมใช้ `jose` แทน `jsonwebtoken`?**  
`jose` รองรับ Next.js Edge Runtime ซึ่ง `middleware.ts` ทำงานอยู่ `jsonwebtoken` ทำงานได้แค่ใน Node.js ปกติ

---

## เปิดไฟล์ที่ต้องแก้

```
apps/admin/src/lib/jwt.ts
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — import และ interface

**คัดลอกโค้ดนี้ลงไฟล์ (ต่อจาก comment header):**

```ts
import { SignJWT, jwtVerify } from 'jose'

// ข้อมูลที่อยู่ใน token
export interface AdminJWTPayload {
  sub: number        // user id
  username: string
  role: 'admin' | 'super_admin'
  iat: number        // เวลาสร้าง (unix)
  exp: number        // หมดอายุ (unix)
}
```

**อธิบาย:**

`SignJWT` — class สำหรับสร้าง JWT token

`jwtVerify` — function สำหรับตรวจสอบและถอดรหัส JWT token

`sub`, `iat`, `exp` — ชื่อ field มาตรฐานของ JWT (RFC 7519) ไม่ได้ตั้งเองตามใจ

---

### ส่วนที่ 2 — secret key

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```ts
// secret key สำหรับเซ็น token — ดึงจาก .env
// อย่าลืมเปลี่ยนตอน production
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'ninja-shop-secret-change-in-production'
)
```

**อธิบาย:**

`process.env.JWT_SECRET` — อ่านค่าจากไฟล์ `.env` ที่ root โปรเจค (จะสร้างใน step ถัดๆ ไป)

`?? 'game-rental-secret-...'` — ถ้าไม่มีค่าใน .env ใช้ค่า default นี้แทน (ใช้ได้แค่ตอน dev เท่านั้น)

`new TextEncoder().encode(...)` — แปลง string เป็น `Uint8Array` เพราะ `jose` ต้องการ key เป็น bytes ไม่ใช่ string

---

### ส่วนที่ 3 — `signToken()`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```ts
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
```

**อธิบาย:**

`Omit<AdminJWTPayload, 'iat' | 'exp'>` — สร้าง type ใหม่จาก `AdminJWTPayload` แต่ตัด `iat` และ `exp` ออก เพราะ caller ไม่ต้องส่งมา ฟังก์ชั่นคำนวณเองจาก `Date.now()`

`Date.now() / 1000` — `Date.now()` คืน milliseconds ต้องหาร 1000 เพื่อให้เป็น seconds ตาม JWT standard

`86400` — 60 วินาที × 60 นาที × 24 ชั่วโมง = 86400 วินาที

`{ ...payload, iat, exp }` — spread operator รวม object เข้าด้วยกัน เช่น `{ sub: '1', username: 'admin', role: 'user', iat: 1234, exp: 5678 }`

---

### ส่วนที่ 4 — `verifyToken()`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```ts
// verify token — คืน null ถ้า invalid หรือหมดอายุ
export async function verifyToken(token: string): Promise<AdminJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as AdminJWTPayload
  } catch {
    return null
  }
}
```

**อธิบาย:**

`jwtVerify(token, secret)` — ตรวจสอบ 3 อย่างพร้อมกัน: signature ถูกไหม, หมดอายุหรือยัง, format ถูกต้องไหม ถ้าผิดอย่างใดอย่างหนึ่งจะ throw error

`try/catch` — ดักจับ error จาก `jwtVerify` แทนที่จะ crash ให้ return `null` แทน

`as unknown as AdminJWTPayload` — `jwtVerify` คืน type กว้างๆ ต้อง cast 2 ขั้นเพื่อบอก TypeScript ว่า payload มี shape ตาม `AdminJWTPayload`

---

## ไฟล์สุดท้ายที่ควรได้

```ts
// apps/admin/src/lib/jwt.ts
// jwt สำหรับ admin

import { SignJWT, jwtVerify } from 'jose'

// ข้อมูลที่อยู่ใน token
export interface AdminJWTPayload {
  sub: number        // user id
  username: string
  role: 'admin' | 'super_admin'
  iat: number        // เวลาสร้าง (unix)
  exp: number        // หมดอายุ (unix)
}

// secret key สำหรับเซ็น token — ดึงจาก .env
// อย่าลืมเปลี่ยนตอน production
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'ninja-shop-secret-change-in-production'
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
```

---

## ตรวจสอบว่าถูกต้อง

รันใน terminal จาก root โปรเจค:

```bash
cd C:\Users\Lucky\Desktop\350\apps\admin
npx tsc --noEmit
```

ไม่มี error = ผ่าน

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.9 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.10 — middleware.ts**
