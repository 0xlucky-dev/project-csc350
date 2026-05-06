// src/app/api/admin/games/search/route.ts
// GET /api/admin/games/search?q=xxx — ค้นหาเกม (autocomplete)
// บอล ดูแลไฟล์นี้

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q') ?? ''

  // ต้องพิมพ์อย่างน้อย 2 ตัวอักษร
  if (q.length < 2) {
    return NextResponse.json({ success: true, data: [] })
  }

  try {
    const games = await prisma.game.findMany({
      where: {
        title: { contains: q }
      },
      select: {
        id: true,
        title: true,
        image_url: true,
        genre: true,
      },
      take: 20,
      orderBy: { title: 'asc' }
    })

    return NextResponse.json({ success: true, data: games })
  } catch (error) {
    console.error('[GET /api/admin/games/search]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
