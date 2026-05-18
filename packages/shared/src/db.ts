// packages/shared/src/db.ts
// สร้าง PrismaClient singleton สำหรับเชื่อมต่อ database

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
