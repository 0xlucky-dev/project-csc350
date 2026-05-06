// src/components/customer/MobileDrawer.tsx
// เมนู slide-in สำหรับ mobile
// ตัส ดูแลไฟล์นี้

'use client'

import Link from 'next/link'

interface MobileDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  return (
    <>
      {/* overlay สีดำด้านหลัง */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* drawer panel */}
      <nav
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-secondary-bg border-r border-border
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* header drawer */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-border">
          <span className="text-accent-blue font-bold text-lg">GAME RENTAL</span>
          {/* ปุ่มปิด */}
          <button
            onClick={onClose}
            aria-label="ปิดเมนู"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-text-secondary hover:text-text-primary"
          >
            ✕
          </button>
        </div>

        {/* nav links */}
        <ul className="flex flex-col px-4 py-6 gap-2">
          <li>
            <Link
              href="/"
              onClick={onClose}
              className="flex items-center min-h-[44px] px-4 rounded-lg text-text-primary hover:bg-card-bg hover:text-accent-blue transition-colors font-medium"
            >
              หน้าหลัก
            </Link>
          </li>
          <li>
            <Link
              href="/"
              onClick={onClose}
              className="flex items-center min-h-[44px] px-4 rounded-lg text-text-primary hover:bg-card-bg hover:text-accent-blue transition-colors font-medium"
            >
              ไอดีทั้งหมด
            </Link>
          </li>
        </ul>
      </nav>
    </>
  )
}
