// src/lib/prisma.ts
// สร้าง PrismaClient เชื่อมต่อ SQLite database
// บอล ดูแลไฟล์นี้
//
// ใช้ pattern singleton เพื่อไม่ให้สร้าง connection ซ้ำตอน dev (hot reload)

import { PrismaClient } from '@prisma/client'

// ประกาศ global type เพื่อเก็บ instance ไว้ระหว่าง hot reload
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// ถ้ามี instance อยู่แล้วใช้อันเดิม ถ้าไม่มีสร้างใหม่
const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
