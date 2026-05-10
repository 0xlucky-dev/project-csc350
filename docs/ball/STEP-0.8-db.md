# Step 0.8 — เขียน `packages/shared/src/db.ts`

**ไฟล์ที่ต้องแก้:** `packages/shared/src/db.ts`  
**ทำโดย:** บอล  
**เวลาประมาณ:** 10 นาที

---

## ทำอะไรใน step นี้?

สร้าง PrismaClient singleton — ตัวเชื่อมต่อ database ที่ทั้งโปรเจคใช้ร่วมกัน

**PrismaClient คืออะไร?**  
คือ object ที่ใช้คุยกับ database เช่น `prisma.account.findMany()` หรือ `prisma.game.create()` แทนการเขียน SQL string เหมือนใน csc350

**ทำไมต้องเป็น Singleton?**  
ถ้าสร้าง `new PrismaClient()` ทุกครั้งที่มี request เข้ามา จะเปิด connection ใหม่ทุกครั้ง ทำให้ database หมด connection ได้ Singleton แก้ปัญหานี้โดยสร้างครั้งเดียวแล้วใช้ซ้ำตลอด

**ต่างจาก csc350 ยังไง?**  
- csc350 ใช้ `mysql2` + เขียน SQL string เอง เช่น `pool.query('SELECT * FROM accounts')`
- โปรเจคนี้ใช้ `Prisma` + เขียนเป็น TypeScript เช่น `prisma.account.findMany()`

---

## เปิดไฟล์ที่ต้องแก้

```
packages/shared/src/db.ts
```

---

## โค้ดที่ต้องเขียน

ไฟล์นี้สั้นมาก มีแค่ 2 ส่วน

### ส่วนที่ 1 — import PrismaClient

**คัดลอกโค้ดนี้ลงไฟล์ (ต่อจาก comment header):**

```ts
import { PrismaClient } from '@prisma/client'
```

**อธิบาย:**

`@prisma/client` — package ที่ Prisma generate ขึ้นมาจาก schema.prisma (จะทำใน step 1B.1) ตอนนี้ยังไม่มี schema แต่เขียนโค้ดไว้ก่อนได้

---

### ส่วนที่ 2 — สร้าง Singleton

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```ts
// globalThis.__prisma — เก็บ instance ไว้ใน global scope
// ป้องกัน Next.js hot-reload สร้าง PrismaClient ใหม่ทุกครั้งที่แก้โค้ด
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined
}

// ถ้ายังไม่มี instance ใน global ให้สร้างใหม่
// ถ้ามีแล้วให้ใช้ตัวเดิม (singleton pattern)
const prisma = globalThis.__prisma ?? new PrismaClient()

// ใน development เก็บไว้ใน global เพื่อให้ hot-reload ไม่สร้างใหม่
if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma
}

export { prisma }
```

**อธิบาย:**

`declare global { var __prisma: PrismaClient | undefined }` — บอก TypeScript ว่า global object มี property ชื่อ `__prisma` ได้ (ไม่งั้น TypeScript จะ error ว่าไม่รู้จัก)

`globalThis.__prisma ?? new PrismaClient()` — ตรวจว่ามี instance อยู่แล้วไหม ถ้ามีใช้ตัวเดิม ถ้าไม่มีสร้างใหม่ `??` คือ nullish coalescing — ถ้าซ้ายเป็น `null` หรือ `undefined` ให้ใช้ขวาแทน

`if (process.env.NODE_ENV !== 'production')` — ทำแค่ใน development เพราะ production ไม่มี hot-reload ไม่จำเป็น

`export { prisma }` — export ออกไปให้ API routes import ใช้ได้

---

## ไฟล์สุดท้ายที่ควรได้

```ts
// packages/shared/src/db.ts
// หน้าที่: สร้าง PrismaClient singleton สำหรับเชื่อมต่อ database
// import ใช้ใน: apps/*/src/app/api/**

import { PrismaClient } from '@prisma/client'

// globalThis.__prisma — เก็บ instance ไว้ใน global scope
// ป้องกัน Next.js hot-reload สร้าง PrismaClient ใหม่ทุกครั้งที่แก้โค้ด
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined
}

// ถ้ายังไม่มี instance ใน global ให้สร้างใหม่
// ถ้ามีแล้วให้ใช้ตัวเดิม (singleton pattern)
const prisma = globalThis.__prisma ?? new PrismaClient()

// ใน development เก็บไว้ใน global เพื่อให้ hot-reload ไม่สร้างใหม่
if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma
}

export { prisma }
```

---

## ตรวจสอบว่าถูกต้อง

รันใน terminal:

```bash
cd packages/shared
npx tsc --noEmit
```

**ถ้าเจอ error แบบนี้:**
```
Cannot find module '@prisma/client'
```
ไม่ต้องตกใจ — เป็นเพราะยังไม่ได้รัน `prisma generate` ซึ่งจะทำใน step 0.14 หลังจากไผ่เขียน schema เสร็จ ข้าม error นี้ไปก่อนได้

**ถ้าเจอ error อื่น** — ตรวจสอบว่า copy โค้ดครบหรือไม่

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.8 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.9 — jwt.ts**
