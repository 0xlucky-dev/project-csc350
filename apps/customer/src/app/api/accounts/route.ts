// GET /api/accounts
// ดึง accounts ทั้งหมดพร้อม games สำหรับหน้าลูกค้า

import { NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'
import type { ApiSuccess, ApiError, Account } from '@game-rental/shared'

export const runtime = 'nodejs'
export const revalidate = 0  // ไม่ cache

// GET /api/accounts
export async function GET(): Promise<NextResponse<ApiSuccess<Account[]> | ApiError>> {
  try {
    const rows = await prisma.account.findMany({
      include: {
        accountGames: {
          include: { game: true },  // AccountGame → Game
          orderBy: { addedAt: 'asc' },
        },
      },
      orderBy: { id: 'asc' },
    })

    // แปลง Prisma result → Account type ที่ frontend ใช้
    const data: Account[] = rows.map((acc) => ({
      id: acc.id,
      account_number: acc.accountNumber,
      account_name: acc.accountName,
      status: acc.status as 'available' | 'rented',  // legacy field
      rented_until: acc.rentedUntil?.toISOString().split('T')[0] ?? null,  // legacy field
      notes: acc.notes,
      price_ps5_own: acc.pricePs5Own,
      price_ps5_shop: acc.pricePs5Shop,
      price_ps4: acc.pricePs4,
      status_ps5_own: acc.statusPs5Own as 'available' | 'rented',
      status_ps5_shop: acc.statusPs5Shop as 'available' | 'rented',
      status_ps4: acc.statusPs4 as 'available' | 'rented',
      rented_until_ps5_own: acc.rentedUntilPs5Own?.toISOString() ?? null,
      rented_until_ps5_shop: acc.rentedUntilPs5Shop?.toISOString() ?? null,
      rented_until_ps4: acc.rentedUntilPs4?.toISOString() ?? null,
      games: acc.accountGames.map((ag) => ({
        id: ag.game.id,
        title: ag.game.title,
        title_en: ag.game.titleEn,
        image_url: ag.game.imageUrl,
        thumbnail_url: ag.game.thumbnailUrl,
        playstation_url: ag.game.playstationUrl,
        genre: ag.game.genre,
      })),
    }))

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/accounts]', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
