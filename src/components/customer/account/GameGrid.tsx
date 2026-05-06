// src/components/customer/account/GameGrid.tsx
// grid รูปเกมทั้งหมดในไอดี
// ตัส ดูแลไฟล์นี้

import type { Game } from '@/types'
import GameThumbnail from './GameThumbnail'

interface GameGridProps {
  games: Game[]
}

export default function GameGrid({ games }: GameGridProps) {
  if (games.length === 0) {
    return (
      <div className="w-full aspect-square bg-secondary-bg rounded-lg flex items-center justify-center">
        <p className="text-text-secondary text-sm">ไม่มีเกม</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
      {games.map(game => (
        <GameThumbnail key={game.id} game={game} />
      ))}
    </div>
  )
}
