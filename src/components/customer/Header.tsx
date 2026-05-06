// src/components/customer/Header.tsx
// header ด้านบน — logo + nav links + hamburger mobile
// ตัส ดูแลไฟล์นี้

'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import MobileDrawer from './MobileDrawer'

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <>
      {/* header fixed ด้านบน */}
      <header className="fixed top-0 left-0 right-0 z-30 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">

            {/* logo ซ้าย */}
            <Link href="/" className="flex-shrink-0">
              <Image
                src="/shop_logo.png"
                alt="Game Rental"
                width={200}
                height={67}
                className="h-14 w-auto md:h-16"
                priority
              />
            </Link>

            {/* nav desktop */}
            <nav className="hidden lg:flex items-center gap-6">
              <Link href="/" className="text-text-primary hover:text-accent-blue transition-colors font-medium min-h-[44px] flex items-center">
                หน้าหลัก
              </Link>
              <Link href="/" className="text-text-primary hover:text-accent-blue transition-colors font-medium min-h-[44px] flex items-center">
                ไอดีทั้งหมด
              </Link>
            </nav>

            {/* hamburger mobile */}
            <button
              aria-label="เปิดเมนู"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-[5px] text-text-primary hover:text-accent-blue transition-colors"
            >
              <div className="w-6 h-0.5 bg-current rounded-full" />
              <div className="w-6 h-0.5 bg-current rounded-full" />
              <div className="w-6 h-0.5 bg-current rounded-full" />
            </button>

          </div>
        </div>
      </header>

      <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  )
}
