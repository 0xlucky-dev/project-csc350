// src/components/customer/account/AccountGrid.tsx
// grid แสดงการ์ดไอดีทั้งหมด (1/2/3 columns ตาม screen size)
// ตัส ดูแลไฟล์นี้

import type { Account, RentalPrice, ContactSettings } from '@/types'
import AccountCard from './AccountCard'

interface AccountGridProps {
  accounts: Account[]
  prices: RentalPrice[]
  contactSettings: ContactSettings
}

export default function AccountGrid({ accounts, prices, contactSettings }: AccountGridProps) {
  if (accounts.length === 0) {
    return (
      <p className="text-center text-text-secondary py-12">ยังไม่มีไอดีในระบบ</p>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {accounts.map(account => (
        <AccountCard
          key={account.id}
          account={account}
          prices={prices}
          contactSettings={contactSettings}
        />
      ))}
    </div>
  )
}
