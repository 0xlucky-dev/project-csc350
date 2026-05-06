// src/app/api/accounts/route.ts
// GET /api/accounts — ดึงรายการไอดีทั้งหมดพร้อมเกม (สำหรับหน้าลูกค้า)
// บอล ดูแลไฟล์นี้

import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import type { ApiSuccess, ApiError, Account } from '@/types'

export const runtime = 'nodejs'
export const revalidate = 0

export async function GET(): Promise<NextResponse<ApiSuccess<Account[]> | ApiError>> {
  try {
    // ดึง accounts พร้อม games ที่เชื่อมอยู่
    const accounts = await prisma.account.findMany({
      include: {
        games: {
          include: {
            game: true
          }
        }
      },
      orderBy: { id: 'asc' }
    })

    // แปลงรูปแบบให้ตรงกับ type Account
    const data: Account[] = accounts.map(acc => ({
      id: acc.id,
      account_number: acc.account_number,
      notes: acc.notes,
      price_ps5_own: acc.price_ps5_own,
      price_ps5_shop: acc.price_ps5_shop,
      price_ps4: acc.price_ps4,
      status_ps5_own: acc.status_ps5_own as 'available' | 'rented',
      status_ps5_shop: acc.status_ps5_shop as 'available' | 'rented',
      status_ps4: acc.status_ps4 as 'available' | 'rented',
      rented_until_ps5_own: acc.rented_until_ps5_own?.toISOString() ?? null,
      rented_until_ps5_shop: acc.rented_until_ps5_shop?.toISOString() ?? null,
      rented_until_ps4: acc.rented_until_ps4?.toISOString() ?? null,
      games: acc.games.map(ag => ({
        id: ag.game.id,
        title: ag.game.title,
        title_en: ag.game.title_en,
        image_url: ag.game.image_url,
        thumbnail_url: ag.game.thumbnail_url,
        playstation_url: ag.game.playstation_url,
        genre: ag.game.genre,
      }))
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
