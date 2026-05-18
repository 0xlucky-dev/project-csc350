# Step 1B.5a — Accounts Page (Part 1: Types & Helper Components)

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/accounts/page.tsx`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 30–35 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าจัดการไอดี (Part 1) — Types, Helpers, และ Components ย่อย

**Part 1 นี้ประกอบด้วย:**
- Types สำหรับ Account และ Form
- Cookie helpers
- GameSearch component (autocomplete)
- GameTags component (แสดง tags ของเกมที่เลือก)
- GameCollage component (แสดงรูปเกมแบบ grid)
- StatusBadge component

---

## เปิดไฟล์ที่ต้องแก้

**สร้างโฟลเดอร์ก่อน:**
```bash
mkdir -p apps/admin/src/app/dashboard/accounts
```

**จากนั้นสร้างไฟล์:**
```
apps/admin/src/app/dashboard/accounts/page.tsx
```

**หมายเหตุ:** ไฟล์นี้จะแบ่งเป็น 3 parts (1B.5a, 1B.5b, 1B.5c) เขียนต่อกันในไฟล์เดียวกัน

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Comment header + imports

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/dashboard/accounts/page.tsx
// หน้าจัดการไอดี — CRUD + game autocomplete + collage

'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import type { Game } from '@game-rental/shared'
```

**อธิบาย:**

`'use client'` — ต้องมีเพราะใช้ useState, useEffect (client component)

`import type { Game }` — import type จาก shared package (ใช้ `type` เพื่อไม่ให้ bundle ตอน build)

---

### ส่วนที่ 2 — Types

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
// ── Types ────────────────────────────────────────────────────────────────────

// AccountRow — ข้อมูลไอดีที่ได้จาก API (ขยายจาก Account ใน shared)
interface AccountRow {
  id: number
  account_number: string
  status: 'available' | 'rented'
  rented_until: string | null
  notes: string | null
  game_count: number
  games: Game[]
  price_ps5_own: number | null
  price_ps5_shop: number | null
  price_ps4: number | null
  status_ps5_own: 'available' | 'rented'
  status_ps5_shop: 'available' | 'rented'
  status_ps4: 'available' | 'rented'
  rented_until_ps5_own: string | null
  rented_until_ps5_shop: string | null
  rented_until_ps4: string | null
}

interface AccountFormState {
  status: 'available' | 'rented'
  rented_until: string
  rented_time: string
  notes: string
  selectedGames: Game[]
  price_ps5_own: string
  price_ps5_shop: string
  price_ps4: string
  status_ps5_own: 'available' | 'rented'
  status_ps5_shop: 'available' | 'rented'
  status_ps4: 'available' | 'rented'
  rented_until_ps5_own: string
  rented_time_ps5_own: string
  rented_until_ps5_shop: string
  rented_time_ps5_shop: string
  rented_until_ps4: string
  rented_time_ps4: string
}

const EMPTY_FORM: AccountFormState = {
  status: 'available',
  rented_until: '',
  rented_time: '',
  notes: '',
  selectedGames: [],
  price_ps5_own: '',
  price_ps5_shop: '',
  price_ps4: '',
  status_ps5_own: 'available',
  status_ps5_shop: 'available',
  status_ps4: 'available',
  rented_until_ps5_own: '',
  rented_time_ps5_own: '',
  rented_until_ps5_shop: '',
  rented_time_ps5_shop: '',
  rented_until_ps4: '',
  rented_time_ps4: '',
}
```

**อธิบาย:**

`AccountRow` — ข้อมูลไอดี 1 ตัวที่ได้จาก API (ไม่ใช้ `Account` จาก shared เพราะมี field เพิ่มเติม)

`Game` — import จาก `@game-rental/shared` แล้ว ไม่ต้องประกาศใหม่

`AccountFormState` — state ของ form เพิ่ม/แก้ไขไอดี (แยก date/time เพื่อใช้กับ input)

`EMPTY_FORM` — ค่าเริ่มต้นของ form ตอนเพิ่มไอดีใหม่

---

### ส่วนที่ 3 — Cookie helpers

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
// ── Cookie helper ─────────────────────────────────────────────────────────────

// getCookie — อ่าน cookie จาก document.cookie
function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? match[2] : null
}

// authHeaders — สร้าง headers พร้อม token สำหรับเรียก API
function authHeaders(): HeadersInit {
  const token = getCookie('admin_token')
  return token 
    ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } 
    : { 'Content-Type': 'application/json' }
}
```

**อธิบาย:**

`getCookie` — ใช้ regex หา cookie ที่ต้องการจาก document.cookie

`authHeaders` — สร้าง headers พร้อม Authorization ถ้ามี token

---

### ส่วนที่ 4 — GameSearch component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
// ── Game Search Autocomplete ──────────────────────────────────────────────────

interface GameSearchProps {
  onSelect: (game: Game) => void  // callback เมื่อเลือกเกม
  selectedIds: number[]           // id ของเกมที่เลือกแล้ว (ไม่แสดงซ้ำ)
}

function GameSearch({ onSelect, selectedIds }: GameSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Game[]>([])
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/admin/games/search?q=${encodeURIComponent(query)}`, {
          headers: authHeaders()
        })
        const json = await res.json()
        setResults(json.data || [])
        setShowResults(true)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)  // debounce 300ms

    return () => clearTimeout(timer)
  }, [query])

  const filteredResults = results.filter(g => !selectedIds.includes(g.id))

  return (
    <div className="relative">
      <input
        type="text"
        placeholder="พิมพ์ชื่อเกมเพื่อค้นหา..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setShowResults(true)}
        onBlur={() => setTimeout(() => setShowResults(false), 200)}
        className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
      />
      
      {showResults && query.length >= 2 && (
        <div className="absolute z-10 w-full mt-1 bg-card-bg border border-border rounded-lg shadow-xl max-h-60 overflow-y-auto">
          {loading ? (
            <div className="px-3 py-2 text-text-secondary text-sm">กำลังค้นหา...</div>
          ) : filteredResults.length === 0 ? (
            <div className="px-3 py-2 text-text-secondary text-sm">ไม่พบเกม</div>
          ) : (
            filteredResults.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => {
                  onSelect(game)
                  setQuery('')
                  setResults([])
                }}
                className="w-full px-3 py-2 text-left hover:bg-secondary-bg transition-colors flex items-center gap-2"
              >
                <div className="relative w-10 h-10 flex-shrink-0">
                  <Image
                    src={game.image_url}
                    alt={game.title}
                    fill
                    className="object-cover rounded"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-text-primary text-sm truncate">{game.title}</div>
                  <div className="text-text-secondary text-xs">{game.genre}</div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
```

**อธิบาย:**

`setTimeout 300ms` — debounce เพื่อไม่ให้เรียก API ทุกครั้งที่พิมพ์

`onBlur setTimeout 200ms` — delay ปิด dropdown เพื่อให้คลิกปุ่มทัน

`filteredResults` — กรองเกมที่เลือกแล้วออก

`encodeURIComponent` — encode query string ให้ปลอดภัย

---

### ส่วนที่ 5 — GameTags component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
// ── Game Tags Display ─────────────────────────────────────────────────────────

interface GameTagsProps {
  games: Game[]
  onRemove: (gameId: number) => void  // callback เมื่อกดปุ่ม X
}

function GameTags({ games, onRemove }: GameTagsProps) {
  if (games.length === 0) {
    return (
      <div className="text-text-secondary text-sm italic">ยังไม่ได้เลือกเกม</div>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {games.map((game) => (
        <div
          key={game.id}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent-blue/20 border border-accent-blue/30 rounded-full text-sm"
        >
          <span className="text-text-primary">{game.title}</span>
          <button
            type="button"
            onClick={() => onRemove(game.id)}
            className="text-text-secondary hover:text-red-400 transition-colors font-bold text-lg leading-none"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
```

**อธิบาย:**

`rounded-full` — ทำให้ tag เป็นรูปแคปซูล

`×` — ใช้ × (HTML entity) แทนไอคอน X

`leading-none` — ลด line-height ให้ × อยู่กึ่งกลาง

---

### ส่วนที่ 6 — GameCollage component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
// ── Game Collage Image ────────────────────────────────────────────────────────

interface GameCollageProps {
  games: Game[]
}

function GameCollage({ games }: GameCollageProps) {
  if (games.length === 0) {
    return (
      <div className="w-full aspect-square bg-card-bg flex items-center justify-center">
        <span className="text-text-secondary text-sm">ไม่มีเกม</span>
      </div>
    )
  }

  // คำนวณ grid layout ตามจำนวนเกม — เติมเต็ม square เสมอ
  let gridClass = ''
  let displayGames = games

  if (games.length === 1) {
    gridClass = 'grid-cols-1 grid-rows-1'
    displayGames = games.slice(0, 1)
  } else if (games.length === 2) {
    gridClass = 'grid-cols-2 grid-rows-1'
    displayGames = games.slice(0, 2)
  } else if (games.length <= 4) {
    gridClass = 'grid-cols-2 grid-rows-2'
    displayGames = games.slice(0, 4)
  } else if (games.length <= 9) {
    gridClass = 'grid-cols-3 grid-rows-3'
    displayGames = games.slice(0, 9)
  } else if (games.length <= 16) {
    gridClass = 'grid-cols-4 grid-rows-4'
    displayGames = games.slice(0, 16)
  } else {
    gridClass = 'grid-cols-5 grid-rows-5'
    displayGames = games.slice(0, 25)
  }

  return (
    <div className={`grid ${gridClass} gap-0 w-full h-full`}>
      {displayGames.map((game) => (
        <div key={game.id} className="relative w-full h-full">
          <Image
            src={game.image_url}
            alt={game.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )
}
```

**อธิบาย:**

`aspect-square` — อัตราส่วน 1:1 (สี่เหลี่ยมจัตุรัส)

`gap-0` — ไม่มีช่องว่างระหว่างรูป (ติดกันเลย)

`slice(0, n)` — เอาแค่ n เกมแรก

`object-cover` — รูปเต็มพื้นที่โดยไม่บิดเบี้ยว

---

### ส่วนที่ 7 — StatusBadge component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```tsx
// ── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: 'available' | 'rented' }) {
  return status === 'available' ? (
    <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-green-900/60 text-green-300">
      ว่าง
    </span>
  ) : (
    <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-red-900/60 text-red-300">
      เช่าแล้ว
    </span>
  )
}
```

**อธิบาย:**

`bg-green-900/60` — สีเขียวเข้มโปร่งแสง 60%

`text-green-300` — ตัวอักษรสีเขียวอ่อน

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Part 1 นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี main component (จะเขียนใน Part 3)
- ยังไม่มี API routes `/api/admin/accounts` และ `/api/admin/games/search` (รอ Ball ทำ Phase 0)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ตรวจสอบว่ามี `import type { Game } from '@game-rental/shared'` แล้ว ✅
3. ไม่มี TypeScript error

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.5a เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.5b — Accounts Page (Part 2: Modal & Dialog)**
