// src/components/customer/HeroSection.tsx
// banner หน้าแรก — logo ใหญ่ + ชื่อร้าน + คำอธิบาย
// ตัส ดูแลไฟล์นี้

import Image from 'next/image'

export default function HeroSection() {
  return (
    <section className="py-8 md:py-12 px-4 relative">
      <div className="container mx-auto text-center max-w-5xl relative z-10">

        {/* logo */}
        <div className="flex justify-center mb-6 relative">
          <div className="absolute inset-0 blur-3xl opacity-40 bg-gradient-to-br from-accent-blue via-accent-blue2 to-accent-blue animate-pulse" />
          <div className="relative">
            <Image
              src="/logo.png"
              alt="Game Rental Shop"
              width={400}
              height={400}
              className="w-64 h-64 md:w-80 md:h-80 object-contain drop-shadow-[0_0_40px_rgba(0,212,255,0.8)] animate-float"
              priority
            />
          </div>
        </div>

        {/* ชื่อ */}
        <div className="relative inline-block">
          <h1 className="relative text-4xl md:text-5xl lg:text-6xl font-bold
            text-transparent bg-clip-text
            bg-gradient-to-r from-accent-blue via-white to-accent-blue2
            leading-tight tracking-wide
            drop-shadow-[0_0_20px_rgba(0,212,255,0.8)]
            animate-gradient-x px-4 py-2 whitespace-nowrap">
            เช่าไอดี PlayStation
          </h1>
          <div className="mt-4 mx-auto w-48 h-1 bg-gradient-to-r from-transparent via-accent-blue to-transparent rounded-full animate-pulse" />
        </div>

      </div>
    </section>
  )
}
