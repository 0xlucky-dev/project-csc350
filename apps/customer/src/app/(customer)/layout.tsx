// src/app/(customer)/layout.tsx
// Layout ฝั่งลูกค้า — ใส่ background animation, stars, orbs, footer
// ตัส ดูแลไฟล์นี้

import Footer from '@/components/customer/Footer'

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* พื้นหลัง */}
      <div className="animated-bg" />

      {/* ดาว 50 ดวง */}
      <div className="stars">
        {[...Array(50)].map((_, i) => (
          <div key={i} className="star" />
        ))}
      </div>

      {/* orb ลอย */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* pt-24 เพื่อเว้นที่ header ที่ fixed อยู่ด้านบน */}
      <div className="flex flex-col min-h-screen">
        <div className="flex-1 pt-24 md:pt-20">
          {children}
        </div>
        <Footer />
      </div>
    </>
  )
}
