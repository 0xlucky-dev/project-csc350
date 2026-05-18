// apps/customer/src/app/page.tsx
// Home page — ดึง accounts, prices, contact settings จาก API

import HeroSection from '../components/HeroSection'
import AccountGridWithSearch from '../components/account/AccountGridWithSearch'
import type { Account, RentalPrice, ContactSettings, ApiSuccess } from '@game-rental/shared'

export const revalidate = 0  // ไม่ cache — ดึงข้อมูลใหม่ทุกครั้ง

async function fetchData(): Promise<{
  accounts: Account[]
  prices: RentalPrice[]
  contactSettings: ContactSettings
} | null> {
  // Server-side fetch ใช้ internal URL
  const base = process.env.INTERNAL_BASE_URL ?? 'http://localhost:7000'

  try {
    const [accountsRes, pricesRes, contactRes] = await Promise.all([
      fetch(`${base}/api/accounts`, { cache: 'no-store' }),
      fetch(`${base}/api/prices`, { cache: 'no-store' }),
      fetch(`${base}/api/settings/contact`, { cache: 'no-store' }),
    ])

    if (!accountsRes.ok || !pricesRes.ok || !contactRes.ok) {
      return null
    }

    const [accountsJson, pricesJson, contactJson]: [
      ApiSuccess<Account[]>,
      ApiSuccess<RentalPrice[]>,
      ApiSuccess<ContactSettings>,
    ] = await Promise.all([
      accountsRes.json(),
      pricesRes.json(),
      contactRes.json(),
    ])

    if (!accountsJson.success || !pricesJson.success || !contactJson.success) {
      return null
    }

    return {
      accounts: accountsJson.data,
      prices: pricesJson.data,
      contactSettings: contactJson.data,
    }
  } catch {
    return null
  }
}

export default async function HomePage() {
  const data = await fetchData()

  return (
    <main>
      {/* Animated background */}
      <div className="animated-bg" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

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
