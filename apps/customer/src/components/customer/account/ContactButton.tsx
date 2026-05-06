// src/components/customer/account/ContactButton.tsx
// ปุ่มติดต่อเช่าเกม — รองรับ LINE, Facebook, หรือ URL ทั่วไป
// ตัส ดูแลไฟล์นี้

interface ContactButtonProps {
  accountNumber: string
  contactUrl: string | null
  lineUrl?: string | null
  facebookUrl?: string | null
}

export default function ContactButton({ contactUrl, lineUrl, facebookUrl }: ContactButtonProps) {
  const hasLine = lineUrl && lineUrl.trim() !== ''
  const hasFacebook = facebookUrl && facebookUrl.trim() !== ''
  const hasContact = contactUrl && contactUrl.trim() !== ''

  // มีทั้ง LINE และ Facebook — แสดง 2 ปุ่ม
  if (hasLine && hasFacebook) {
    return (
      <div className="grid grid-cols-2 gap-3">
        <a href={lineUrl!} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-3 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors">
          LINE
        </a>
        <a href={facebookUrl!} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors">
          Facebook
        </a>
      </div>
    )
  }

  // มีแค่ LINE
  if (hasLine) {
    return (
      <a href={lineUrl!} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-3 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors">
        ติดต่อเช่าเกม (LINE)
      </a>
    )
  }

  // มีแค่ Facebook
  if (hasFacebook) {
    return (
      <a href={facebookUrl!} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors">
        ติดต่อเช่าเกม (Facebook)
      </a>
    )
  }

  // fallback contact_url
  if (hasContact) {
    return (
      <a href={contactUrl!} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-3 rounded-lg bg-gradient-to-r from-accent-blue to-accent-blue2 text-white text-sm font-semibold hover:opacity-90 transition-opacity">
        ติดต่อเช่าเกม
      </a>
    )
  }

  return null
}
