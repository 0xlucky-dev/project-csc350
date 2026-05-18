# Step 1B.3 — เขียน `apps/admin/src/app/layout.tsx` + `globals.css` + `dashboard/layout.tsx`

**ไฟล์ที่ต้องแก้:** 3 ไฟล์  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 25–30 นาที

---

## ทำอะไรใน step นี้?

สร้าง 3 ไฟล์พื้นฐานของ admin app:
1. **Root layout** — ครอบทุกหน้า (font + globals.css)
2. **Globals CSS** — CSS variables + custom scrollbar + time input fix
3. **Dashboard layout** — sidebar (desktop) + drawer (mobile)

---

## เปิดไฟล์ที่ต้องแก้

**สร้างโฟลเดอร์ก่อน (ถ้ายังไม่มี):**
```bash
mkdir -p apps/admin/src/app/dashboard
```

**จากนั้นสร้างไฟล์:**
```
apps/admin/src/app/dashboard/layout.tsx
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ไฟล์ที่ 1 — `apps/admin/src/app/layout.tsx`

**เปิดไฟล์:** `apps/admin/src/app/layout.tsx`

```tsx
// apps/admin/src/app/layout.tsx
// Root layout ของ admin app

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Ninja Shop Admin',
  description: 'Admin Dashboard for Ninja Shop',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th">
      <body className={`${inter.className} bg-background text-text-primary min-h-screen`}>
        {children}
      </body>
    </html>
  )
}
```

**อธิบาย:**

`Inter` — font จาก Google Fonts (ไม่ต้องโหลดไฟล์เอง ต่างจาก customer app)

`min-h-screen` — body สูงอย่างน้อยเต็มหน้าจอ

---

### ไฟล์ที่ 2 — `apps/admin/src/app/globals.css`

**เปิดไฟล์:** `apps/admin/src/app/globals.css` **ลบทั้งหมด** แล้วเขียนใหม่:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: #0a0e27;
  --secondary-bg: #1a1f3a;
  --accent-blue: #00d4ff;
  --accent-blue2: #0066ff;
  --text-primary: #ffffff;
  --text-secondary: #a0aec0;
  --card-bg: #151a30;
  --border: #2d3748;
}

body {
  background-color: var(--background);
  color: var(--text-primary);
}

/* บังคับ time input เป็น 24 ชั่วโมง */
input[type="time"] {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}

input[type="time"]::-webkit-datetime-edit-ampm-field {
  display: none;
}

input[type="time"]::-webkit-calendar-picker-indicator {
  filter: invert(1);
}
```

**อธิบาย:**

CSS variables เหมือนกับ customer app — ใช้ theme เดียวกัน

`input[type="time"]` — ซ่อน AM/PM field และ invert สีไอคอน calendar ให้เห็นใน dark mode

---

### ส่วนที่ 1 — Comment header + imports (dashboard/layout.tsx)

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/dashboard/layout.tsx
// layout หลักของ admin dashboard — มี sidebar (desktop) + drawer (mobile)

'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
```

**อธิบาย:**

`'use client'` — ต้องมีเพราะใช้ useState (client component)

`usePathname` — ใช้เช็คว่าอยู่หน้าไหน เพื่อ highlight menu ที่ active

---

### ส่วนที่ 2 — Navigation links config

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
const NAV_LINKS = [
  { href: '/dashboard', label: 'ภาพรวม' },
  { href: '/dashboard/accounts', label: 'ไอดี' },
  { href: '/dashboard/games', label: 'เกม' },
  { href: '/dashboard/users', label: 'ผู้ใช้' },
  { href: '/dashboard/settings', label: 'ตั้งค่า' },
]
```

**อธิบาย:**

เก็บ links ไว้ใน array เพื่อไม่ต้องเขียนซ้ำใน desktop sidebar และ mobile drawer

---

### ส่วนที่ 3 — NavLinks component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
// NavLinks — แสดง menu links พร้อม highlight ตัวที่ active
function NavLinks({ onLinkClick }: { onLinkClick?: () => void }) {
  const pathname = usePathname()

  return (
    <ul className="flex flex-col gap-1 px-3 py-4">
      {NAV_LINKS.map(({ href, label }) => {
        const isActive =
          href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onLinkClick}
              className={`flex items-center min-h-[44px] min-w-[44px] px-4 rounded-lg font-medium transition-colors
                ${
                  isActive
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
```

**อธิบาย:**

`onLinkClick` — callback ที่จะถูกเรียกตอนคลิก link (ใช้ปิด drawer บน mobile)

`isActive` — เช็คว่า link นี้ active ไหม:
- ถ้า href คือ `/dashboard` ต้อง match pathname เป๊ะ (ไม่งั้น `/dashboard/accounts` จะ active ด้วย)
- ถ้า href อื่น ใช้ `startsWith` (เช่น `/dashboard/accounts` จะ active ทั้ง `/dashboard/accounts` และ `/dashboard/accounts/123`)

`min-h-[44px] min-w-[44px]` — ขนาดขั้นต่ำสำหรับ touch target (accessibility)

---

### ส่วนที่ 4 — LogoutButton component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
// LogoutButton — ลบ cookie แล้ว redirect ไป /login
function LogoutButton() {
  function handleLogout() {
    document.cookie = 'admin_token=; max-age=0; path=/'
    window.location.href = '/login'
  }

  return (
    <button
      onClick={handleLogout}
      className="flex items-center min-h-[44px] min-w-[44px] w-full px-4 mx-3 mb-4 rounded-lg
        text-text-secondary hover:bg-card-bg hover:text-text-primary transition-colors font-medium"
    >layo
    </button>
  )
}
```

**อธิบาย:**

`max-age=0` — ลบ cookie ทันที (ตั้งอายุเป็น 0 วินาที)

`window.location.href` — redirect แบบ hard reload (ไม่ใช้ router.push เพราะต้องการให้ clear state ทั้งหมด)

---

### ส่วนที่ 5 — SidebarContent component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
// SidebarContent — เนื้อหาใน sidebar (logo + nav + logout)
// ใช้ร่วมกันทั้ง desktop sidebar และ mobile drawer
function SidebarContent({ onLinkClick }: { onLinkClick?: () => void }) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center h-16 px-6 border-b border-border shrink-0">
        <Image
          src="/shop_logo.png"
          alt="NINJA SHOP"
          width={1200}
          height={400}
          className="h-14 w-auto md:h-16"
        />
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto">
        <NavLinks onLinkClick={onLinkClick} />
      </div>

      {/* Logout */}
      <div className="shrink-0 border-t border-border pt-2">
        <LogoutButton />
      </div>
    </div>
  )
}
```

**อธิบาย:**

`shrink-0` — ป้องกันไม่ให้ logo และ logout button ถูกบีบเมื่อ nav ยาวเกินไป

`flex-1 overflow-y-auto` — nav จะขยายเต็มพื้นที่ที่เหลือ และ scroll ได้ถ้ายาวเกิน

---

### ส่วนที่ 6 — Main layout component (part 1)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
// DashboardLayout — layout หลักที่ wrap ทุกหน้าใน /dashboard
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* ── Desktop sidebar (fixed, visible ≥1024px) ── */}
      <aside className="hidden lg:flex fixed top-0 left-0 h-full w-64 flex-col bg-secondary-bg border-r border-border z-30">
        <SidebarContent />
      </aside>
```

**อธิบาย:**

`drawerOpen` — state เปิด/ปิด drawer บน mobile

`hidden lg:flex` — ซ่อนบน mobile (<1024px) แสดงบน desktop (≥1024px)

`fixed` — sidebar ติดขอบซ้ายตลอด ไม่ scroll ตาม content

`w-64` — ความกว้าง 256px (16rem)

---

### ส่วนที่ 7 — Main layout component (part 2 - Mobile header)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```tsx
      {/* ── Mobile top bar (visible <1024px) ── */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center h-16 px-4 bg-secondary-bg border-b border-border">
        {/* Hamburger */}
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="เปิดเมนู"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <line x1="3" y1="6"  x2="19" y2="6"  stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="3" y1="11" x2="19" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="3" y1="16" x2="19" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        <Image
          src="/shop_logo.png"
          alt="NINJA SHOP"
          width={1200}
          height={400}
          className="h-14 w-auto md:h-16 ml-3"
        />
      </header>
```

**อธิบาย:**

`lg:hidden` — แสดงแค่บน mobile (<1024px)

`aria-label` — accessibility สำหรับ screen reader

`aria-hidden="true"` — ซ่อน SVG จาก screen reader (เพราะมี aria-label ที่ button แล้ว)

---

### ส่วนที่ 8 — Main layout component (part 3 - Mobile drawer)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 7:**

```tsx
      {/* ── Mobile drawer overlay ── */}
      <div
        className={`lg:hidden fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* ── Mobile drawer panel ── */}
      <nav
        role="navigation"
        aria-label="Admin navigation"
        className={`lg:hidden fixed top-0 left-0 z-50 h-full w-64 bg-secondary-bg border-r border-border
          transform transition-transform duration-300 ease-in-out
          ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Drawer header with close button */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-border">
          <Image
            src="/shop_logo.png"
            alt="NINJA SHOP"
            width={1200}
            height={400}
            className="h-14 w-auto md:h-16"
          />
          <button
            onClick={() => setDrawerOpen(false)}
            aria-label="ปิดเมนู"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <line x1="4" y1="4" x2="16" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <line x1="16" y1="4" x2="4" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <SidebarContent onLinkClick={() => setDrawerOpen(false)} />
      </nav>
```

**อธิบาย:**

**Overlay:**
- `pointer-events-none` — ปิดการคลิกเมื่อ drawer ปิด (ไม่งั้นจะบล็อกการคลิกหน้าหลัก)
- `bg-black/60` — พื้นหลังสีดำโปร่งแสง 60%

**Drawer panel:**
- `translate-x-0` — แสดง drawer (เลื่อนมาที่ตำแหน่งปกติ)
- `-translate-x-full` — ซ่อน drawer (เลื่อนออกไปทางซ้ายเต็มความกว้าง)
- `onLinkClick={() => setDrawerOpen(false)}` — ปิด drawer เมื่อคลิก link

---

### ส่วนที่ 9 — Main layout component (part 4 - Main content)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 8:**

```tsx
      {/* ── Main content ── */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        {children}
      </main>
    </div>
  )
}
```

**อธิบาย:**

`lg:ml-64` — เว้นที่ด้านซ้าย 256px บน desktop (เพราะ sidebar กว้าง 256px)

`pt-16` — เว้นที่ด้านบน 64px บน mobile (เพราะ header สูง 64px)

`lg:pt-0` — ไม่เว้นที่ด้านบนบน desktop (ไม่มี header)

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API routes (รอ Ball ทำ Phase 0 เสร็จ)
- ยังไม่มีไฟล์ `public/shop_logo.png` (ต้อง copy จาก csc350 หรือใช้ logo ของคุณ)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. ถ้ามี `shop_logo.png` แล้ว ลองเปิด http://localhost:7001/dashboard ดูว่า sidebar แสดงถูกต้อง

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.3 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.4 — Dashboard Overview Page**
