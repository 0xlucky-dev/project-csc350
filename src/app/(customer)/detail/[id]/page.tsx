// src/app/(customer)/detail/[id]/page.tsx
// หน้ารายละเอียดไอดี — แสดงเกมทั้งหมด, ราคา, ปุ่มติดต่อ
// URL: /detail/1 (id คือ account_number)
// บอล ดูแล data fetching / ตัส ดูแล component ที่แสดงผล

import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Account, ContactSettings } from '@/types'
import Header from '@/components/customer/Header'
import ContactButton from '@/components/customer/account/ContactButton'
import PriceStatusCard from '@/components/customer/account/PriceStatusCard'

interface PageProps {
  params: { id: string }
}

// ดึงข้อมูล account จาก account_number
async function getAccount(accountNumber: string): Promise<Account | null> {
  try {
    const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
    const res = await fetch(`${base}/api/accounts`, { cache: 'no-store' })
    if (!res.ok) return null

    const data = await res.json()
    const accounts = data.data as Account[]
    return accounts.find(a => a.account_number === accountNumber) ?? null
  } catch {
    return null
  }
}

// ดึงค่า contact settings
async function getContactSettings(): Promise<ContactSettings> {
  try {
    const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
    const res = await fetch(`${base}/api/settings/contact`, { cache: 'no-store' })
    if (!res.ok) return { contact_url: null, line_url: null, facebook_url: null }
    const data = await res.json()
    return data.data as ContactSettings
  } catch {
    return { contact_url: null, line_url: null, facebook_url: null }
  }
}

export default async function DetailPage({ params }: PageProps) {
  const [account, contactSettings] = await Promise.all([
    getAccount(params.id),
    getContactSettings(),
  ])

  // ถ้าไม่เจอ account แสดงหน้า 404
  if (!account) notFound()

  return (
    <>
      <Header />
      <main className="min-h-screen pb-12 px-4">
        <div className="container mx-auto max-w-6xl">

          {/* ปุ่มกลับ */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-accent-blue transition-colors mb-6"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            กลับหน้าหลัก
          </Link>

          {/* หัวข้อไอดี */}
          <div className="glass rounded-xl p-6 mb-6">
            <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
              ID No.{account.account_number}
            </h1>
            <p className="text-text-secondary">
              จำนวนเกม: <span className="text-accent-blue font-bold">{account.games?.length || 0}</span> เกม
            </p>
          </div>

          {/* grid รูปเกม */}
          <div className="glass rounded-xl p-6 mb-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">รายชื่อเกมทั้งหมด</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
              {account.games?.map((game) => (
                <div key={game.id} className="group">
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-secondary-bg">
                    {game.image_url ? (
                      <Image
                        src={game.image_url}
                        alt={game.title}
                        fill
                        sizes="12vw"
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-2xl">🎮</span>
                      </div>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-text-primary line-clamp-2 group-hover:text-accent-blue transition-colors">
                    {game.title}
                  </p>
                </div>
              ))}
            </div>
            {(!account.games || account.games.length === 0) && (
              <p className="text-text-secondary text-center py-8">ไม่มีเกมในไอดีนี้</p>
            )}
          </div>

          {/* ราคาและปุ่มติดต่อ */}
          <div className="glass rounded-xl p-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">ราคาเช่าและสถานะ</h2>
            <div className="flex flex-col gap-3 mb-6">
              <PriceStatusCard
                label="PS5 ไอดีตัวเอง"
                price={account.price_ps5_own}
                duration={30}
                status={account.status_ps5_own}
                rentedUntil={account.rented_until_ps5_own}
              />
              <PriceStatusCard
                label="PS5 ไอดีร้าน"
                price={account.price_ps5_shop}
                duration={30}
                status={account.status_ps5_shop}
                rentedUntil={account.rented_until_ps5_shop}
              />
              <PriceStatusCard
                label="PS4"
                price={account.price_ps4}
                duration={30}
                status={account.status_ps4}
                rentedUntil={account.rented_until_ps4}
              />
            </div>
            <ContactButton
              accountNumber={account.account_number}
              contactUrl={contactSettings.contact_url}
              lineUrl={contactSettings.line_url}
              facebookUrl={contactSettings.facebook_url}
            />
          </div>

        </div>
      </main>
    </>
  )
}
