// src/app/layout.tsx
// Root layout — ครอบทุกหน้า โหลด font และ background
// ตัส ดูแลไฟล์นี้

import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Game Rental — เช่าไอดี PlayStation',
  description: 'เช่าไอดี PlayStation ราคาถูก พร้อมเกมหลากหลาย',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="bg-background text-text-primary min-h-screen">
        {children}
      </body>
    </html>
  )
}
