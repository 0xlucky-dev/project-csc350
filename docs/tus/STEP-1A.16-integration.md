# STEP 1A.16 — เชื่อม API จริง ⚠️

## ⚠️ รอ Ball ก่อน

**ห้ามทำ step นี้จนกว่า Ball จะแจ้งว่า `prisma generate` เสร็จแล้ว**

Ball ต้องรอ Phai ทำ step 1B.2 (migrate) ก่อน แล้วค่อยรัน:
```bash
cd packages/shared
npx prisma generate
```

---

## เมื่อ Ball แจ้งว่าพร้อมแล้ว

เปิดไฟล์ `apps/customer/src/app/page.tsx`

## แก้ไขโค้ด

**ลบ stub data ทั้งหมด** แล้วเขียนใหม่:

```tsx
// apps/customer/src/app/page.tsx
// Home page — fetch accounts, prices, contact settings แล้ว render AccountGrid with search

import HeroSection from '../components/HeroSection'
import AccountGridWithSearch from '../components/account/AccountGridWithSearch'
import type { Account, RentalPrice, ContactSettings, ApiSuccess } from '@game-rental/shared'

export const revalidate = 0 // Disable cache, always fetch fresh data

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
```

## อธิบาย

- **async function**: Server Component — fetch ฝั่ง server
- **Promise.all**: fetch 3 APIs พร้อมกัน
- **cache: 'no-store'**: ไม่ cache ข้อมูล
- **revalidate: 0**: ดึงข้อมูลใหม่ทุกครั้ง
- **Error handling**: ถ้า fetch ไม่สำเร็จ แสดงข้อความ error

## ตรวจสอบ

1. บันทึกไฟล์
2. รัน `npm run dev` ที่ root
3. เปิด http://localhost:7000
4. ควรเห็นข้อมูลจาก database จริง (ถ้า Phai seed data แล้ว)
5. ถ้ายังไม่มีข้อมูล จะแสดง "ยังไม่มีไอดีในระบบ"

**เสร็จแล้ว! Tus ทำครบทุก step แล้ว** 🎉
