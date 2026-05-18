// GET /api/admin/games — list ทั้งหมด
// POST /api/admin/games — สร้างใหม่

import { NextRequest, NextResponse } from 'next/server'
import { prisma, gameSchema } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const games = await prisma.game.findMany({ orderBy: { id: 'asc' } })
    const data = games.map((g) => ({
      id: g.id,
      title: g.title,
      title_en: g.titleEn,
      image_url: g.imageUrl,
      thumbnail_url: g.thumbnailUrl,
      playstation_url: g.playstationUrl,
      genre: g.genre,
    }))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/games]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  let body: unknown
  try { body = await request.json() } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const parsed = gameSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'ข้อมูลไม่ถูกต้อง', fields: parsed.error.flatten().fieldErrors } },
      { status: 400 }
    )
  }

  const { title, title_en, image_url, thumbnail_url, playstation_url, genre } = parsed.data

  try {
    // เช็ค duplicate ก่อน
    const existing = await prisma.game.findFirst({ where: { title } })
    if (existing) {
      return NextResponse.json(
        { success: false, error: { code: 'DUPLICATE', message: 'เกมนี้มีอยู่ในระบบแล้ว' } },
        { status: 409 }
      )
    }

    const game = await prisma.game.create({
      data: {
        title,
        titleEn: title_en ?? null,
        imageUrl: image_url ?? null,
        thumbnailUrl: thumbnail_url ?? null,
        playstationUrl: playstation_url ?? null,
        genre: genre ?? null,
      },
    })
    return NextResponse.json({ success: true, data: { id: game.id } }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/admin/games]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
