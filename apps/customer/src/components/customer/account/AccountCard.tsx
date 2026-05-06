// src/components/customer/account/AccountCard.tsx
// การ์ดไอดีแต่ละตัว — แสดงรูปเกม, ราคา, สถานะ, ปุ่มติดต่อ
// ตัส ดูแลไฟล์นี้

import Link from 'next/link'
import type { Account, RentalPrice, ContactSettings } from '@/types'
import GameGrid from './GameGrid'
import PriceStatusCard from './PriceStatusCard'
import ContactButton from './ContactButton'

interface AccountCardProps {
  account: Account
  prices: RentalPrice[]
  contactSettings: ContactSettings
}

export default function AccountCard({ account, prices, contactSettings }: AccountCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl glass p-6 glow-on-hover">

      {/* หัวการ์ด — เลขไอดี */}
      <div className="flex items-center justify-between gap-2">
        <Link href={`/detail/${account.account_number}`} className="hover:text-accent-blue transition-colors">
          <h3 className="text-text-primary font-bold text-xl">
            ID No.{account.account_number}
          </h3>
        </Link>
      </div>

      {/* รูปเกม — กดแล้วไปหน้ารายละเอียด */}
      <Link href={`/detail/${account.account_number}`} className="block">
        <GameGrid games={account.games} />
      </Link>

      {/* ราคาและสถานะแต่ละประเภท */}
      <div className="flex flex-col gap-2">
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

      {/* ปุ่มติดต่อ */}
      <ContactButton
        accountNumber={account.account_number}
        contactUrl={contactSettings.contact_url}
        lineUrl={contactSettings.line_url}
        facebookUrl={contactSettings.facebook_url}
      />

    </div>
  )
}
