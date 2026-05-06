// src/app/(admin)/dashboard/layout.tsx
// layout dashboard — sidebar desktop + drawer mobile
// ไผ่ ดูแลไฟล์นี้

'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

// รายการเมนูใน sidebar
const NAV_LINKS = [
  { href: '/dashboard', label: 'ภาพรวม' },
  { href: '/dashboard/accounts', label: 'ไอดี' },
  { href: '/dashboard/games', label: 'เกม' },
  { href: '/dashboard/prices', label: 'ราคา' },
  { href: '/dashboard/settings', label: 'ตั้งค่า' },
  { href: '/dashboard/users', label: 'ผู้ใช้' },
]

// component nav links ใช้ทั้ง sidebar และ drawer
function NavLinks({ onLinkClick }: { onLinkClick?: () => void }) {
  const pathname = usePathname()

  return (
    <ul className="flex flex-col gap-1 px-3 py-4">
      {NAV_LINKS.map(({ href, label }) => {
        // active ถ้า path ตรงกัน
        const isActive = href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onLinkClick}
              className={`flex items-center min-h-[44px] px-4 rounded-lg font-medium transition-colors
                ${isActive
                  ? 'bg-card-bg text-accent-blue'
                  : 'text-text-secondary hover:bg-card-bg hover:text-text-primary'
                }`}
            >
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// ปุ่ม logout — ลบ cookie แล้ว redirect ไป /login
function LogoutButton() {
  function handleLogout() {
    document.cookie = 'admin_token=; max-age=0; path=/'
    window.location.href = '/login'
  }

  return (
    <button
      onClick={handleLogout}
      className="flex items-center min-h-[44px] w-full px-4 mx-3 mb-4 rounded-lg text-text-secondary hover:bg-card-bg hover:text-text-primary transition-colors font-medium"
    >
      ออกจากระบบ
    </button>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-text-primary">

      {/* sidebar desktop (≥1024px) */}
      <aside className="hidden lg:flex fixed top-0 left-0 h-full w-64 flex-col bg-secondary-bg border-r border-border z-30">
        <div className="flex items-center h-16 px-6 border-b border-border">
          <Image src="/shop_logo.png" alt="Game Rental" width={160} height={54} className="h-10 w-auto" />
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <div className="border-t border-border pt-2">
          <LogoutButton />
        </div>
      </aside>

      {/* topbar mobile (<1024px) */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center h-16 px-4 bg-secondary-bg border-b border-border">
        {/* hamburger */}
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="เปิดเมนู"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-text-secondary hover:text-text-primary"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <line x1="3" y1="6"  x2="19" y2="6"  stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="3" y1="11" x2="19" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="3" y1="16" x2="19" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <Image src="/shop_logo.png" alt="Game Rental" width={160} height={54} className="h-10 w-auto ml-3" />
      </header>

      {/* overlay drawer mobile */}
      <div
        className={`lg:hidden fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setDrawerOpen(false)}
      />

      {/* drawer panel mobile */}
      <nav className={`lg:hidden fixed top-0 left-0 z-50 h-full w-64 bg-secondary-bg border-r border-border
        transform transition-transform duration-300 ease-in-out
        ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-border">
          <Image src="/shop_logo.png" alt="Game Rental" width={160} height={54} className="h-10 w-auto" />
          {/* ปุ่มปิด drawer */}
          <button
            onClick={() => setDrawerOpen(false)}
            aria-label="ปิดเมนู"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-text-secondary hover:text-text-primary"
          >
            ✕
          </button>
        </div>
        <NavLinks onLinkClick={() => setDrawerOpen(false)} />
        <LogoutButton />
      </nav>

      {/* content หลัก */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        {children}
      </main>

    </div>
  )
}
