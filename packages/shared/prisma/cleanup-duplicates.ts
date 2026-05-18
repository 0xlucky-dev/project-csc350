// packages/shared/prisma/cleanup-duplicates.ts
// ลบเกมที่ซ้ำ — เกมที่มี "Digital" ต่อท้ายคือเกมเดียวกัน

import { PrismaClient } from '@prisma/client'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// ตั้ง DATABASE_URL ด้วย absolute path
process.env.DATABASE_URL = `file:${join(__dirname, 'data.db')}`

const prisma = new PrismaClient()

async function main() {
  console.log('🧹 Cleaning up duplicate games...')

  // หาเกมทั้งหมดที่มี "Digital" ในชื่อ
  const digitalGames = await prisma.game.findMany({
    where: {
      OR: [
        { title: { contains: ' Digital' } },
        { title: { contains: ' digital' } },
        { title: { endsWith: ' Digital' } },
        { title: { endsWith: ' digital' } },
      ],
    },
  })

  console.log(`📊 Found ${digitalGames.length} games with "Digital" in title`)

  let deleted = 0
  let skipped = 0

  for (const game of digitalGames) {
    // ลบ " Digital" หรือ " digital" ออกจากชื่อ
    const baseName = game.title
      .replace(/ Digital$/i, '')
      .replace(/ digital$/i, '')
      .trim()

    // เช็คว่ามีเกมชื่อเดียวกัน (ไม่มี Digital) อยู่ไหม
    const baseGame = await prisma.game.findFirst({
      where: {
        title: baseName,
        id: { not: game.id },
      },
    })

    if (baseGame) {
      // มีเกมชื่อเดียวกันอยู่ → ลบตัว Digital ออก
      try {
        await prisma.game.delete({
          where: { id: game.id },
        })
        deleted++
        if (deleted % 100 === 0) {
          console.log(`   Deleted ${deleted} games...`)
        }
      } catch (err) {
        console.error(`   Error deleting "${game.title}":`, err)
      }
    } else {
      // ไม่มีเกมชื่อเดียวกัน → เก็บไว้
      skipped++
    }
  }

  console.log(`✅ Cleanup complete!`)
  console.log(`   Deleted: ${deleted} duplicate games`)
  console.log(`   Kept: ${skipped} unique digital games`)

  // นับเกมที่เหลือ
  const totalGames = await prisma.game.count()
  console.log(`📊 Total games remaining: ${totalGames}`)
}

main()
  .catch((e) => {
    console.error('❌ Cleanup failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
