// src/components/customer/account/StatusBadge.tsx
// badge แสดงสถานะ ว่าง (เขียว) หรือ ไม่ว่าง (แดง)
// ตัส ดูแลไฟล์นี้

interface StatusBadgeProps {
  status: 'available' | 'rented'
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'available') {
    return (
      <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-green-500/20 text-green-400 border border-green-500/40">
        ว่าง
      </span>
    )
  }

  return (
    <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-red-500/20 text-red-400 border border-red-500/40">
      ไม่ว่าง
    </span>
  )
}
