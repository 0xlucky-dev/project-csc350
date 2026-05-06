// src/components/customer/account/PriceStatusCard.tsx
// แสดงราคา + สถานะ + วันเหลือ สำหรับแต่ละประเภท (PS5 own / PS5 shop / PS4)
// ตัส ดูแลไฟล์นี้

interface PriceStatusCardProps {
  label: string           // เช่น "PS5 ไอดีตัวเอง"
  price: number | null    // ราคา (null = ไม่มีประเภทนี้)
  duration: number        // จำนวนวัน
  status: 'available' | 'rented' | null
  rentedUntil: string | null
}

// คำนวณวันที่เหลือ
function daysRemaining(rentedUntil: string | null): number {
  if (!rentedUntil) return 0
  const diff = new Date(rentedUntil).getTime() - Date.now()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  return days > 0 ? days : 0
}

export default function PriceStatusCard({ label, price, duration, status, rentedUntil }: PriceStatusCardProps) {
  // ถ้าไม่มีราคา ไม่แสดง
  if (!price || price <= 0) return null

  const isAvailable = !status || status === 'available'
  const days = isAvailable ? 0 : daysRemaining(rentedUntil)

  return (
    <div className={`w-full px-4 py-3 rounded-lg border-2 transition-all
      ${isAvailable
        ? 'bg-green-500/10 border-green-500/40 hover:border-green-500/60'
        : 'bg-red-500/10 border-red-500/40 hover:border-red-500/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* ราคา */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-text-primary font-semibold">{label}</span>
          <span className="text-accent-blue font-bold text-lg">฿{price}</span>
          <span className="text-text-secondary text-sm">{duration} วัน</span>
        </div>

        {/* สถานะ */}
        <div className="flex items-center gap-2">
          <span className="text-sm">|</span>
          {isAvailable ? (
            <span className="text-green-400 font-semibold">ว่าง</span>
          ) : (
            <>
              <span className="text-red-400 font-semibold">ไม่ว่าง</span>
              {days > 0 && (
                <>
                  <span className="text-sm">|</span>
                  <span className="text-orange-400 font-semibold">เหลือ: {days} วัน</span>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
