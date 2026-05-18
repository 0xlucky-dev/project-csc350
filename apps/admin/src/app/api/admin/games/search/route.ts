// GET /api/admin/games/search?q=xxx — autocomplete ค้นหาเกม

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const q = new URL(request.url).searchParams.get('q') ?? ''

  if (q.length < 2) {
    return NextResponse.json({ success: true, data: [] })
  }

  try {
    const games = await prisma.game.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { titleEn: { contains: q } },
        ],
      },
      select: { id: true, title: true, imageUrl: true, genre: true },
      take: 20,
      orderBy: { title: 'asc' },
    })

    const data = games.map((g) => ({
      id: g.id,
      title: g.title,
      image_url: g.imageUrl,
      genre: g.genre,
    }))

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/games/search]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'เกิดข้อผิดพลาด' } },
      { status: 500 }
    )
  }
}
