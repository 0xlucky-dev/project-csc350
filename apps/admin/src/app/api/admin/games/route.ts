// src/app/api/admin/games/route.ts
// GET /api/admin/games — ดึงเกมทั้งหมด
// POST /api/admin/games — เพิ่มเกมใหม่
// บอล ดูแลไฟล์นี้

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { gameSchema } from '@/validators'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const games = await prisma.game.findMany({ orderBy: { id: 'asc' } })
    return NextResponse.json({ success: true, data: games })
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
  try {
    body = await request.json()
  } catch {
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

  try {
    const game = await prisma.game.create({
      data: {
        title: parsed.data.title.trim(),
        title_en: parsed.data.title_en ?? null,
        image_url: parsed.data.image_url ?? null,
        thumbnail_url: parsed.data.thumbnail_url ?? null,
        playstation_url: parsed.data.playstation_url ?? null,
        genre: parsed.data.genre ?? null,
      }
    })
    return NextResponse.json({ success: true, data: { id: game.id } }, { status: 201 })
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: { code: 'DUPLICATE', message: 'เกมนี้มีอยู่ในระบบแล้ว', fields: { title: ['เกมนี้มีอยู่ในระบบแล้ว'] } } },
        { status: 409 }
      )
    }
    console.error('[POST /api/admin/games]', error)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
