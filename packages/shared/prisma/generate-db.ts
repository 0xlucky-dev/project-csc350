// packages/shared/prisma/generate-db.ts
// สร้าง dev.db พร้อมข้อมูลเริ่มต้น (admin user + games)

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const prisma = new PrismaClient()

async function main() {
  console.log('🗄️  Creating data.db with initial data...')

  // 1. Seed rental prices
  console.log('📊 Seeding rental prices...')
  await prisma.rentalPrice.upsert({
    where: { rentalType: 'ps5_own' },
    update: {},
    create: {
      rentalType: 'ps5_own',
      price: 150.00,
      durationDays: 30,
      description: 'PS5 (เครื่องตัวเอง)',
      isActive: true,
    },
  })

  await prisma.rentalPrice.upsert({
    where: { rentalType: 'ps5_shop' },
    update: {},
    create: {
      rentalType: 'ps5_shop',
      price: 100.00,
      durationDays: 30,
      description: 'PS5 (เครื่องร้าน)',
      isActive: true,
    },
  })

  await prisma.rentalPrice.upsert({
    where: { rentalType: 'ps4' },
    update: {},
    create: {
      rentalType: 'ps4',
      price: 80.00,
      durationDays: 30,
      description: 'PS4',
      isActive: true,
    },
  })
  console.log('✅ Rental prices seeded')

  // 2. Seed admin user (admin/admin123)
  console.log('👤 Seeding admin user...')
  const passwordHash = await bcrypt.hash('admin123', 10)
  await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update: { passwordHash, role: 'super_admin' },
    create: {
      username: 'admin',
      passwordHash,
      role: 'super_admin',
      isActive: true,
    },
  })
  console.log('✅ Admin user seeded (username: admin, password: admin123)')

  // 3. Seed settings
  console.log('⚙️  Seeding settings...')
  await prisma.setting.upsert({
    where: { settingKey: 'contact_url' },
    update: {},
    create: {
      settingKey: 'contact_url',
      settingValue: 'https://line.me/R/ti/p/@700pgxfz',
      description: 'Contact URL',
      dataType: 'string',
    },
  })

  await prisma.setting.upsert({
    where: { settingKey: 'line_url' },
    update: {},
    create: {
      settingKey: 'line_url',
      settingValue: null,
      description: 'LINE URL (deprecated)',
      dataType: 'string',
    },
  })

  await prisma.setting.upsert({
    where: { settingKey: 'facebook_url' },
    update: {},
    create: {
      settingKey: 'facebook_url',
      settingValue: null,
      description: 'Facebook URL (deprecated)',
      dataType: 'string',
    },
  })
  console.log('✅ Settings seeded')

  // 4. Import games from game-store-catalog
  console.log('🎮 Importing games from catalog...')
  const catalogPath = path.join(__dirname, '../../../csc350/game-store-catalog')
  
  if (fs.existsSync(catalogPath)) {
    const ps5Path = path.join(catalogPath, 'ps5')
    const ps4Path = path.join(catalogPath, 'ps4')
    
    let gamesImported = 0
    
    // Import PS5 games
    if (fs.existsSync(ps5Path)) {
      const ps5Files = fs.readdirSync(ps5Path).filter(f => f.endsWith('.json'))
      
      for (const file of ps5Files) {
        try {
          const filePath = path.join(ps5Path, file)
          const content = fs.readFileSync(filePath, 'utf-8')
          const games = JSON.parse(content)
          
          if (Array.isArray(games)) {
            for (const game of games) {
              if (game.name && game.type === 'game') {
                try {
                  await prisma.game.upsert({
                    where: { title: game.name },
                    update: {},
                    create: {
                      title: game.name,
                      titleEn: game.name,
                      imageUrl: game.image || null,
                      thumbnailUrl: game.image || null,
                      playstationUrl: game.href || null,
                      genre: null,
                      description: null,
                    },
                  })
                  gamesImported++
                } catch (err) {
                  // Skip duplicates
                }
              }
            }
          }
        } catch (err) {
          console.error(`Error importing ${file}:`, err)
        }
      }
    }
    
    // Import PS4 games
    if (fs.existsSync(ps4Path)) {
      const ps4Files = fs.readdirSync(ps4Path).filter(f => f.endsWith('.json'))
      
      for (const file of ps4Files) {
        try {
          const filePath = path.join(ps4Path, file)
          const content = fs.readFileSync(filePath, 'utf-8')
          const games = JSON.parse(content)
          
          if (Array.isArray(games)) {
            for (const game of games) {
              if (game.name && game.type === 'game') {
                try {
                  await prisma.game.upsert({
                    where: { title: game.name },
                    update: {},
                    create: {
                      title: game.name,
                      titleEn: game.name,
                      imageUrl: game.image || null,
                      thumbnailUrl: game.image || null,
                      playstationUrl: game.href || null,
                      genre: null,
                      description: null,
                    },
                  })
                  gamesImported++
                } catch (err) {
                  // Skip duplicates
                }
              }
            }
          }
        } catch (err) {
          console.error(`Error importing ${file}:`, err)
        }
      }
    }
    
    console.log(`✅ Imported ${gamesImported} games from catalog`)
  } else {
    console.log('⚠️  game-store-catalog not found at:', catalogPath)
    console.log('   Skipping game import')
  }

  console.log('🎉 data.db created successfully!')
  console.log('📍 Location: packages/shared/prisma/data.db')
  console.log('👤 Admin login: admin / admin123')
}

main()
  .catch((e) => {
    console.error('❌ Failed to create data.db:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
