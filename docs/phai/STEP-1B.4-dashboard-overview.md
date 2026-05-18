# Step 1B.4 — เขียน `apps/admin/src/app/dashboard/page.tsx`

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/page.tsx`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 35–40 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้า Dashboard Overview ที่แสดงสถิติและรายการไอดีทั้งหมด

**Features:**
- 3 stat cards: จำนวนไอดีทั้งหมด, ที่ถูกเช่า, ใกล้หมดอายุ (3 วัน)
- Grid แสดงไอดีทั้งหมดพร้อมรูป collage ของเกม
- Responsive: 2-8 columns ตามขนาดหน้าจอ

---

## เปิดไฟล์ที่ต้องแก้

**โฟลเดอร์ควรมีอยู่แล้วจาก STEP-1B.3**

**สร้างไฟล์:**
```
apps/admin/src/app/dashboard/page.tsx
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Comment header + imports

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/dashboard/page.tsx
// หน้า dashboard overview — แสดงสถิติและรายการไอดีทั้งหมด

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import type { Account, Game } from '@game-rental/shared'
import Image from 'next/image'
```

**อธิบาย:**

`redirect` — ใช้ redirect ไป /login ถ้าไม่มี token

`cookies` — อ่าน admin_token จาก cookie

`@game-rental/shared` — import types จาก shared package (ต้องแก้จาก @ninja-shop/shared)

---

### ส่วนที่ 2 — Types

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
interface AccountRow {
  id: number
  account_number: string
  account_name: string | null
  status: 'available' | 'rented'
  rented_until: string | null
  notes: string | null
  price_ps5_own: number | null
  price_ps5_shop: number | null
  price_ps4: number | null
  status_ps5_own: 'available' | 'rented'
  status_ps5_shop: 'available' | 'rented'
  status_ps4: 'available' | 'rented'
  rented_until_ps5_own: string | null
  rented_until_ps5_shop: string | null
  rented_until_ps4: string | null
  games: Game[]
}

interface DashboardStats {
  totalAccounts: number      // จำนวนไอดีทั้งหมด
  rentedAccounts: number     // จำนวนที่ถูกเช่า
  expiringAccounts: number   // จำนวนที่ใกล้หมดอายุ (3 วัน)
}
```

**อธิบาย:**

`AccountRow` — ข้อมูลไอดี 1 ตัวที่ได้จาก API (มี games array ด้วย)

`DashboardStats` — สถิติที่จะแสดงใน stat cards

---

### ส่วนที่ 3 — Helper functions

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
// authHeaders — สร้าง headers พร้อม token สำหรับเรียก API
function authHeaders() {
  const cookieStore = cookies()
  const token = cookieStore.get('admin_token')?.value
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  }
}

// getAccounts — ดึงข้อมูลไอดีทั้งหมดจาก API
async function getAccounts(): Promise<AccountRow[]> {
  try {
    const baseUrl = process.env.INTERNAL_BASE_URL || 'http://localhost:7001'
    const res = await fetch(`${baseUrl}/api/admin/accounts`, {
      headers: authHeaders(),
      cache: 'no-store',  // ไม่ cache เพื่อให้ได้ข้อมูลล่าสุดเสมอ
    })

    if (res.status === 401) {
      redirect('/login')  // ถ้าไม่มี token หรือหมดอายุ redirect ไป login
    }

    if (!res.ok) {
      console.error('[getAccounts] Failed:', res.status)
      return []
    }

    const data = await res.json()
    return data.data || []
  } catch (error) {
    console.error('[getAccounts]', error)
    return []
  }
}
```

**อธิบาย:**

`INTERNAL_BASE_URL` — ใช้ตอน deploy (เช่น http://localhost:7001 ใน dev)

`cache: 'no-store'` — บังคับให้ fetch ใหม่ทุกครั้ง ไม่ใช้ cache

`res.status === 401` — ถ้า unauthorized redirect ไป /login

---

### ส่วนที่ 4 — Calculate stats function

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
// calculateStats — คำนวณสถิติจาก accounts
function calculateStats(accounts: AccountRow[]): DashboardStats {
  const now = new Date()
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

  let rentedCount = 0
  let expiringCount = 0

  accounts.forEach(account => {
    // นับจำนวนที่ถูกเช่า (ถ้ามีอย่างน้อย 1 ประเภทที่ถูกเช่า)
    const hasRented = 
      account.status_ps5_own === 'rented' ||
      account.status_ps5_shop === 'rented' ||
      account.status_ps4 === 'rented'
    
    if (hasRented) {
      rentedCount++
    }

    // นับจำนวนที่ใกล้หมดอายุ (ภายใน 3 วัน)
    const expiringDates = [
      account.status_ps5_own === 'rented' ? account.rented_until_ps5_own : null,
      account.status_ps5_shop === 'rented' ? account.rented_until_ps5_shop : null,
      account.status_ps4 === 'rented' ? account.rented_until_ps4 : null,
    ].filter(Boolean)  // เอาแค่ที่ไม่ใช่ null

    const hasExpiring = expiringDates.some(dateStr => {
      if (!dateStr) return false
      const expiryDate = new Date(dateStr)
      return expiryDate >= now && expiryDate <= threeDaysFromNow
    })

    if (hasExpiring) {
      expiringCount++
    }
  })

  return {
    totalAccounts: accounts.length,
    rentedAccounts: rentedCount,
    expiringAccounts: expiringCount,
  }
}
```

**อธิบาย:**

`threeDaysFromNow` — วันที่ 3 วันจากนี้ (ใช้เช็คว่าใกล้หมดอายุไหม)

`hasRented` — เช็คว่ามีอย่างน้อย 1 ประเภทที่ถูกเช่า

`expiringDates` — เก็บแค่วันหมดอายุของประเภทที่ถูกเช่า

`some()` — คืน true ถ้ามีอย่างน้อย 1 วันที่อยู่ในช่วง 3 วัน

---

### ส่วนที่ 5 — GameCollage component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
// GameCollage — แสดงรูปเกมแบบ collage (grid)
function GameCollage({ games }: { games: Game[] }) {
  if (games.length === 0) {
    return (
      <div className="w-full aspect-[3/4] bg-secondary-bg rounded-lg flex items-center justify-center">
        <p className="text-text-secondary text-xs">ไม่มีเกม</p>
      </div>
    )
  }

  const displayGames = games.slice(0, 24)  // แสดงสูงสุด 24 เกม
  
  // คำนวณจำนวน columns ตามจำนวนเกม
  const cols = displayGames.length === 1 ? 1 
    : displayGames.length === 2 ? 2 
    : displayGames.length === 3 ? 3 
    : displayGames.length <= 6 ? 3 
    : displayGames.length <= 12 ? 4 
    : 6
  
  const rows = Math.ceil(displayGames.length / cols)
  
  // คำนวณ aspect ratio ตามจำนวนเกม
  let aspectRatio = '3/4'
  if (displayGames.length === 1) aspectRatio = '3/4'
  else if (displayGames.length === 2) aspectRatio = '3/2'
  else if (displayGames.length === 3) aspectRatio = '9/4'
  else if (displayGames.length === 4) aspectRatio = '1/1'
  else if (displayGames.length <= 6) aspectRatio = '3/2'
  else if (displayGames.length <= 9) aspectRatio = '4/3'
  else if (displayGames.length <= 12) aspectRatio = '16/9'
  else aspectRatio = '2/1'

  return (
    <div className="w-full" style={{ aspectRatio }}>
      <div 
        className="grid gap-0.5 h-full" 
        style={{ 
          gridTemplateColumns: `repeat(${cols}, 1fr)`, 
          gridTemplateRows: `repeat(${rows}, 1fr)` 
        }}
      >
        {displayGames.map((game) => (
          <div key={game.id} className="relative w-full h-full bg-secondary-bg overflow-hidden">
            {game.image_url ? (
              <Image
                src={game.image_url}
                alt={game.title}
                fill
                sizes="200px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-4 h-4 text-text-secondary" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
```

**อธิบาย:**

`slice(0, 24)` — เอาแค่ 24 เกมแรก (ไม่งั้น grid จะใหญ่เกินไป)

`cols` — จำนวน columns ขึ้นอยู่กับจำนวนเกม (1-6 columns)

`aspectRatio` — อัตราส่วนของ collage ให้ดูสวยตามจำนวนเกม

`gap-0.5` — ช่องว่างระหว่างรูปเล็กน้อย (2px)

`object-cover` — รูปเต็มพื้นที่โดยไม่บิดเบี้ยว

---

### ส่วนที่ 6 — StatCard component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
// StatCard — card แสดงสถิติ 1 ตัว
function StatCard({ title, value, icon, color }: { 
  title: string
  value: number
  icon: string
  color: string 
}) {
  return (
    <div className="bg-card-bg border border-border rounded-lg p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-text-secondary text-sm">{title}</p>
          <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
        </div>
        <div className={`text-4xl ${color}`}>{icon}</div>
      </div>
    </div>
  )
}
```

**อธิบาย:**

`icon` — emoji ที่จะแสดง (เช่น 📦, 🔒, ⏰)

`color` — class สี Tailwind (เช่น text-accent-blue, text-red-400)

---

### ส่วนที่ 7 — Main page component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```tsx
// DashboardPage — หน้า dashboard หลัก
export default async function DashboardPage() {
  const accounts = await getAccounts()
  const stats = calculateStats(accounts)

  return (
    <div className="p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">ภาพรวม Dashboard</h1>
        <p className="text-text-secondary mt-1">สรุปข้อมูลและรายการไอดีทั้งหมด</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard
          title="จำนวนไอดีทั้งหมด"
          value={stats.totalAccounts}
          icon="📦"
          color="text-accent-blue"
        />
        <StatCard
          title="จำนวนที่ถูกเช่า"
          value={stats.rentedAccounts}
          icon="🔒"
          color="text-red-400"
        />
        <StatCard
          title="ใกล้หมดอายุ (3 วัน)"
          value={stats.expiringAccounts}
          icon="⏰"
          color="text-orange-400"
        />
      </div>

      {/* Accounts List */}
      <div className="bg-card-bg border border-border rounded-lg p-4">
        <h2 className="text-lg font-bold text-text-primary mb-4">รายการไอดีทั้งหมด</h2>
        
        {accounts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary">ยังไม่มีไอดี</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-2">
            {accounts.map((account) => {
              const hasRented = 
                account.status_ps5_own === 'rented' ||
                account.status_ps5_shop === 'rented' ||
                account.status_ps4 === 'rented'

              return (
                <div
                  key={account.id}
                  className="bg-secondary-bg border border-border rounded-lg p-1 hover:border-accent-blue transition-colors"
                >
                  {/* Account Number */}
                  <div className="flex items-center justify-between mb-1 px-0.5">
                    <h3 className="text-text-primary font-semibold text-xs">
                      No.{account.account_number}
                    </h3>
                    {hasRented && (
                      <span className="text-[10px] px-1 py-0.5 rounded bg-red-500/20 text-red-400">
                        เช่า
                      </span>
                    )}
                  </div>

                  {/* Game Collage */}
                  <div className="mb-1 rounded overflow-hidden">
                    <GameCollage games={account.games} />
                  </div>

                  {/* Game Count */}
                  <div className="px-0.5">
                    <p className="text-text-secondary text-[10px]">
                      {account.games.length} เกม
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
```

**อธิบาย:**

`async function` — ใช้ async เพราะต้อง await getAccounts()

`grid-cols-2 sm:grid-cols-3 ...` — responsive grid: 2 cols (mobile) → 8 cols (2xl)

`hasRented` — แสดง badge "เช่า" ถ้ามีอย่างน้อย 1 ประเภทที่ถูกเช่า

`hover:border-accent-blue` — เปลี่ยนสี border ตอน hover

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API route `/api/admin/accounts` (รอ Ball ทำ Phase 0 เสร็จ)
- ยังไม่มีไฟล์ `public/shop_logo.png`

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ตรวจสอบว่าใช้ import path `@game-rental/shared` แล้ว ✅
3. ไม่มี TypeScript error
4. เมื่อ Ball ทำ API routes เสร็จแล้ว ลองเปิด http://localhost:7001/dashboard ดูว่าแสดงสถิติและรายการไอดีถูกต้อง

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.4 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.5a — Accounts Page (Types & Helpers)**
