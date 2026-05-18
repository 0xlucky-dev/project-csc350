// packages/shared/prisma/vacuum.ts
// VACUUM database เพื่อลดขนาดไฟล์หลังลบข้อมูล

import { PrismaClient } from '@prisma/client'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

process.env.DATABASE_URL = `file:${join(__dirname, 'data.db')}`

const prisma = new PrismaClient()

async function main() {
  console.log('🧹 Running VACUUM to reclaim space...')
  
  await prisma.$executeRawUnsafe('VACUUM')
  
  console.log('✅ VACUUM complete!')
}

main()
  .catch((e) => {
    console.error('❌ VACUUM failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
