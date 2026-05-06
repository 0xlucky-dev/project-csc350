// src/components/customer/account/GameThumbnail.tsx
// รูปเกมแต่ละชิ้น — hover แสดงชื่อ, fallback emoji ถ้าไม่มีรูป
// ตัส ดูแลไฟล์นี้

'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { Game } from '@/types'

interface GameThumbnailProps {
  game: Pick<Game, 'id' | 'title' | 'image_url' | 'thumbnail_url'>
}

export default function GameThumbnail({ game }: GameThumbnailProps) {
  const [imgError, setImgError] = useState(false)
  const src = game.thumbnail_url ?? game.image_url

  return (
    <div className="relative group aspect-[3/4] w-full overflow-hidden rounded bg-secondary-bg">
      {!imgError && src ? (
        <Image
          src={src}
          alt={game.title}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover"
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        // fallback ถ้าไม่มีรูป
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-text-secondary">
          <span className="text-3xl">🎮</span>
          <span className="text-xs text-center px-1 leading-tight">{game.title}</span>
        </div>
      )}

      {/* ชื่อเกม overlay ตอน hover */}
      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <p className="w-full px-2 pb-2 text-xs text-white font-medium leading-tight line-clamp-2">
          {game.title}
        </p>
      </div>
    </div>
  )
}
