// src/app/(customer)/page.tsx
// หน้าแรก — ดึงข้อมูลไอดีทั้งหมดแล้วส่งให้ AccountGridWithSearch แสดงผล
// บอล ดูแล data fetching / ตัส ดูแล component ที่แสดงผล

import HeroSection from '@/components/customer/HeroSection'
import AccountGridWithSearch from '@/components/customer/account/AccountGridWithSearch'
import type { Account, RentalPrice, ContactSettings } from '@/types'

// ไม่ cache — โหลดข้อมูลใหม่ทุกครั้ง
export const revalidate = 0

// ดึงข้อมูลทั้งหมดพร้อมกัน 3 API
async function fetchData() {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

  try {
    const [accountsRes, pricesRes, contactRes] = await Promise.all([
      fetch(`${base}/api/accounts`, { cache: 'no-store' }),
      fetch(`${base}/api/prices`, { cache: 'no-store' }),
      fetch(`${base}/api/settings/contact`, { cache: 'no-store' }),
    ])

    if (!accountsRes.ok || !pricesRes.ok || !contactRes.ok) return null

    const [accountsJson, pricesJson, contactJson] = await Promise.all([
      accountsRes.json(),
      pricesRes.json(),
      contactRes.json(),
    ])

    return {
      accounts: accountsJson.data as Account[],
      prices: pricesJson.data as RentalPrice[],
      contactSettings: contactJson.data as ContactSettings,
    }
  } catch {
    return null
  }
}

export default async function HomePage() {
  const data = await fetchData()

  return (
    <main>
      <HeroSection />
      <div className="container mx-auto px-4 py-8 relative z-10">
        {data === null ? (
          <p className="text-center text-red-400 py-12">
            ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่อีกครั้ง
          </p>
        ) : (
          <AccountGridWithSearch
            accounts={data.accounts}
            prices={data.prices}
            contactSettings={data.contactSettings}
          />
        )}
      </div>
    </main>
  )
}
