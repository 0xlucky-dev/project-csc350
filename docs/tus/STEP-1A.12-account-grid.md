# STEP 1A.12 — AccountGrid Component

## เปิดไฟล์

`apps/customer/src/components/account/AccountGrid.tsx`

## โค้ดที่ต้องเขียน

```tsx
// apps/customer/src/components/account/AccountGrid.tsx
// Grid layout สำหรับแสดง Account Cards ทั้งหมด (responsive 1/2/3 columns)

import type { Account, RentalPrice, ContactSettings } from '@game-rental/shared'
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
      {accounts.map((account) => (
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
```

## อธิบาย

- **ง่ายมาก**: แค่ loop แสดง AccountCard
- **Responsive grid**:
  - Mobile: 1 column
  - Tablet (md): 2 columns
  - Desktop (lg): 3 columns
- **gap-6**: ช่องว่างระหว่าง card

## ตรวจสอบ

1. บันทึกไฟล์
2. ไม่มี error
