// apps/customer/src/app/layout.tsx
// Root layout for Game Rental Customer Website

import type { Metadata } from 'next'
import './globals.css'
import Footer from '../components/Footer'

export const metadata: Metadata = {
  title: 'Ninja Shop — PlayStation ID Rental',
  description: 'เช่าไอดี PlayStation ราคาถูก พร้อมเกมหลากหลาย',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th">
      <body className="bg-background text-text-primary min-h-screen flex flex-col">
        {/* Background with image */}
        <div className="animated-bg" />
        
        {/* Twinkling stars */}
        <div className="stars">
          {[...Array(50)].map((_, i) => (
            <div key={i} className="star" />
          ))}
        </div>
        
        {/* Floating orbs */}
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        
        {/* pt-24 md:pt-20 offsets the fixed header height (compact header) */}
        <div className="flex-1 pt-24 md:pt-20">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  )
}
