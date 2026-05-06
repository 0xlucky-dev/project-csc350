// src/app/(admin)/dashboard/page.tsx
// หน้า overview — สถิติ + รายการไอดีทั้งหมด
// ไผ่ ดูแลไฟล์นี้ (layout/UI) / บอล ดูแล API ที่ดึงข้อมูล

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Image from 'next/image'

// ดึงข้อมูล accounts จาก API
async function getAccounts() {
  try {
    const cookieStore = cookies()
    const token = cookieStore.get('admin_token')?.value
    const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

    const res = await fetch(`${base}/api/admin/accounts`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
      cache: 'no-store',
    })

    if (res.status === 401) redirect('/login')
    if (!res.ok) return []

    const data = await res.json()
    return data.data ?? []
  } catch {
    return []
  }
}

// การ์ดสถิติ
function StatCard({ title, value, icon, color }: { title: string; value: number; icon: string; color: string }) {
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

// collage รูปเกมในไอดี
function GameCollage({ games }: { games: any[] }) {
  if (games.length === 0) {
    return (
      <div className="w-full aspect-square bg-secondary-bg rounded-lg flex items-center justify-center">
        <p className="text-text-secondary text-xs">ไม่มีเกม</p>
      </div>
    )
  }

  const display = games.slice(0, 4)
  const cols = display.length === 1 ? 1 : 2

  return (
    <div className={`grid gap-0.5 w-full aspect-square`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {display.map((game: any) => (
        <div key={game.id} className="relative w-full h-full bg-secondary-bg overflow-hidden">
          {game.image_url ? (
            <Image src={game.image_url} alt={game.title} fill sizes="100px" className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-xl">🎮</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default async function DashboardPage() {
  const accounts = await getAccounts()

  // คำนวณสถิติ
  const now = new Date()
  const threeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

  let rentedCount = 0
  let expiringCount = 0

  accounts.forEach((acc: any) => {
    const hasRented = acc.status_ps5_own === 'rented' || acc.status_ps5_shop === 'rented' || acc.status_ps4 === 'rented'
    if (hasRented) rentedCount++

    const dates = [acc.rented_until_ps5_own, acc.rented_until_ps5_shop, acc.rented_until_ps4].filter(Boolean)
    const hasExpiring = dates.some((d: string) => {
      const date = new Date(d)
      return date >= now && date <= threeDays
    })
    if (hasExpiring) expiringCount++
  })

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">ภาพรวม Dashboard</h1>
        <p className="text-text-secondary mt-1">สรุปข้อมูลและรายการไอดีทั้งหมด</p>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard title="จำนวนไอดีทั้งหมด" value={accounts.length} icon="📦" color="text-accent-blue" />
        <StatCard title="จำนวนที่ถูกเช่า" value={rentedCount} icon="🔒" color="text-red-400" />
        <StatCard title="ใกล้หมดอายุ (3 วัน)" value={expiringCount} icon="⏰" color="text-orange-400" />
      </div>

      {/* รายการไอดี */}
      <div className="bg-card-bg border border-border rounded-lg p-4">
        <h2 className="text-lg font-bold text-text-primary mb-4">รายการไอดีทั้งหมด</h2>
        {accounts.length === 0 ? (
          <p className="text-center text-text-secondary py-12">ยังไม่มีไอดี</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
            {accounts.map((acc: any) => {
              const hasRented = acc.status_ps5_own === 'rented' || acc.status_ps5_shop === 'rented' || acc.status_ps4 === 'rented'
              return (
                <div key={acc.id} className="bg-secondary-bg border border-border rounded-lg p-1 hover:border-accent-blue transition-colors">
                  <div className="flex items-center justify-between mb-1 px-0.5">
                    <h3 className="text-text-primary font-semibold text-xs">No.{acc.account_number}</h3>
                    {hasRented && (
                      <span className="text-[10px] px-1 py-0.5 rounded bg-red-500/20 text-red-400">เช่า</span>
                    )}
                  </div>
                  <div className="mb-1 rounded overflow-hidden">
                    <GameCollage games={acc.games} />
                  </div>
                  <p className="text-text-secondary text-[10px] px-0.5">{acc.games.length} เกม</p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
