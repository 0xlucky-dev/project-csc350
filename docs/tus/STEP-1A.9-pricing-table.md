# STEP 1A.9 — PricingTable Component

## เปิดไฟล์

`apps/customer/src/components/account/PricingTable.tsx`

## โค้ดที่ต้องเขียน

```tsx
// apps/customer/src/components/account/PricingTable.tsx
// ตารางราคาเช่า 3 ประเภท (PS5 เครื่องตัวเอง / PS5 เครื่องร้าน / PS4)

import type { RentalPrice, RentalType } from '@game-rental/shared'

const RENTAL_TYPE_LABELS: Record<RentalType, string> = {
  ps5_own: 'PS5 (เครื่องตัวเอง)',
  ps5_shop: 'PS5 (เครื่องร้าน)',
  ps4: 'PS4',
}

interface PricingTableProps {
  prices: RentalPrice[]
}

export default function PricingTable({ prices }: PricingTableProps) {
  const activePrices = prices.filter((p) => p.is_active)

  if (activePrices.length === 0) {
    return null
  }

  return (
    <div className="w-full">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-text-secondary border-b border-border">
            <th className="text-left py-1 font-medium">ประเภท</th>
            <th className="text-right py-1 font-medium">ราคา</th>
            <th className="text-right py-1 font-medium">ระยะเวลา</th>
          </tr>
        </thead>
        <tbody>
          {activePrices.map((price) => (
            <tr key={price.id} className="border-b border-border/50 last:border-0">
              <td className="py-1.5 text-text-primary">
                {RENTAL_TYPE_LABELS[price.rental_type]}
              </td>
              <td className="py-1.5 text-right text-accent-blue font-semibold">
                ฿{price.price.toLocaleString()}
              </td>
              <td className="py-1.5 text-right text-text-secondary">
                {price.duration_days} วัน
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

## อธิบาย

- **RENTAL_TYPE_LABELS**: แปลง enum เป็นภาษาไทย
- **activePrices**: กรองเฉพาะราคาที่ active
- **toLocaleString()**: แสดงตัวเลขมีคอมม่า (1,000)
- **last:border-0**: แถวสุดท้ายไม่มีขอบ

## ตรวจสอบ

1. บันทึกไฟล์
2. ไม่มี error
