// POST /api/admin/accounts/[id]/games
// เพิ่มเกมหลายตัวให้ไอดี (bulk add)

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@game-rental/shared'

export const runtime = 'nodejs'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const accountId = Number(params.id)
  if (!Number.isInteger(accountId) || accountId <= 0) {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_ID', message: 'Account ID ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Request body ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  const { game_ids } = body ?? {}
  if (!Array.isArray(game_ids) || game_ids.length === 0) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'กรุณาระบุ game_ids' } },
      { status: 400 }
    )
  }

  const validIds = game_ids.filter((id: any) => Number.isInteger(id) && id > 0)
  if (validIds.length === 0) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'game_ids ไม่ถูกต้อง' } },
      { status: 400 }
    )
  }

  try {
    // เพิ่มเกมทีละตัว ถ้ามีอยู่แล้วจะ skip
    let added = 0
    for (const gameId of validIds) {
      try {
        await prisma.accountGame.create({
          data: { accountId, gameId },
        })
        added++
      } catch (err: any) {
        // P2002 = unique constraint violation (เกมนี้มีอยู่แล้ว) → skip
        if (err?.code !== 'P2002') throw err
      }
    }

    return NextResponse.json({ success: true, data: { added } })
  } catch (err) {
    console.error('[POST /api/admin/accounts/[id]/games]', err)
    return NextResponse.json(
      { success: false, error: { code: 'DB_ERROR', message: 'ระบบขัดข้องชั่วคราว' } },
      { status: 500 }
    )
  }
}
