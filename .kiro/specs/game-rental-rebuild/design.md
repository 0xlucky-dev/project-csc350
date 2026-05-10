# Design — Game Rental Rebuild

## Stack

| ส่วน | เดิม (csc350) | ใหม่ |
|------|--------------|------|
| Database | MySQL + mysql2 | SQLite + Prisma |
| Monorepo | Turborepo | Turborepo (เหมือนเดิม) |
| Framework | Next.js 14 | Next.js 14 (เหมือนเดิม) |
| Auth | JWT (jose) | JWT (jose) (เหมือนเดิม) |
| Styling | Tailwind CSS | Tailwind CSS (เหมือนเดิม) |
| Validation | Zod | Zod (เหมือนเดิม) |

## โครงสร้างโปรเจค

```
game-rental/                    ← root (npm run dev รัน 2 apps)
├── turbo.json
├── package.json
├── apps/
│   ├── customer/               ← port 7000
│   │   ├── public/
│   │   │   ├── shop_logo.png
│   │   │   ├── logo.png
│   │   │   ├── background.png
│   │   │   └── fonts/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── globals.css
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── detail/[game_id]/page.tsx
│   │   │   │   └── api/
│   │   │   │       ├── accounts/route.ts
│   │   │   │       ├── prices/route.ts
│   │   │   │       └── settings/contact/route.ts
│   │   │   └── components/
│   │   │       ├── Header.tsx
│   │   │       ├── HeroSection.tsx
│   │   │       ├── Footer.tsx
│   │   │       ├── MobileDrawer.tsx
│   │   │       └── account/
│   │   │           ├── StatusBadge.tsx
│   │   │           ├── PriceStatusCard.tsx
│   │   │           ├── ContactButton.tsx
│   │   │           ├── GameThumbnail.tsx
│   │   │           ├── GameGrid.tsx
│   │   │           ├── AccountCard.tsx
│   │   │           ├── AccountGrid.tsx
│   │   │           └── AccountGridWithSearch.tsx
│   │   ├── tailwind.config.ts
│   │   ├── next.config.js
│   │   └── package.json
│   │
│   └── admin/                  ← port 7001
│       ├── public/
│       │   └── shop_logo.png
│       ├── src/
│       │   ├── app/
│       │   │   ├── globals.css
│       │   │   ├── layout.tsx
│       │   │   ├── login/page.tsx
│       │   │   ├── dashboard/
│       │   │   │   ├── layout.tsx
│       │   │   │   ├── page.tsx
│       │   │   │   ├── accounts/page.tsx
│       │   │   │   ├── games/page.tsx
│       │   │   │   ├── prices/page.tsx
│       │   │   │   ├── settings/page.tsx
│       │   │   │   └── users/page.tsx
│       │   │   └── api/admin/
│       │   │       ├── auth/login/route.ts
│       │   │       ├── accounts/route.ts
│       │   │       ├── accounts/[id]/route.ts
│       │   │       ├── games/route.ts
│       │   │       ├── games/[id]/route.ts
│       │   │       ├── games/search/route.ts
│       │   │       ├── prices/route.ts
│       │   │       ├── prices/[id]/route.ts
│       │   │       ├── settings/route.ts
│       │   │       ├── settings/[key]/route.ts
│       │   │       ├── users/route.ts
│       │   │       └── users/[id]/route.ts
│       │   ├── lib/
│       │   │   └── jwt.ts
│       │   └── middleware.ts
│       ├── tailwind.config.ts
│       ├── next.config.js
│       └── package.json
│
├── packages/
│   └── shared/
│       ├── prisma/
│       │   └── schema.prisma   ← ไผ่เขียน
│       └── src/
│           ├── types.ts
│           ├── validators.ts
│           ├── db.ts
│           └── index.ts
│
└── docs/
    ├── TEACH_BALL.md           ← คู่มือบอล
    ├── TEACH_TAS.md            ← คู่มือตัส
    └── TEACH_PHAI.md           ← คู่มือไผ่
```

## ความแตกต่างจาก csc350

### Database
- csc350 ใช้ `mysql2` + raw SQL queries
- ใหม่ใช้ `Prisma` + SQLite — เขียน query เป็น TypeScript แทน SQL string

### API Pattern
- csc350: `import pool from '@ninja-shop/shared/db'` แล้วเขียน SQL
- ใหม่: `import prisma from '@/lib/prisma'` แล้วใช้ Prisma query

### ContactButton
- csc350: แสดง 2 ปุ่ม (LINE + Facebook) ถ้ามีทั้งคู่
- ใหม่: **1 ปุ่มเดียว** เสมอ (ใช้ URL แรกที่มี: line_url → facebook_url → contact_url)

## วิธีสอน Hybrid

แต่ละ step ใน TEACH_*.md มีโครงสร้างนี้:

1. **อธิบาย** — ทำอะไร ทำไมต้องมี
2. **ดูตัวอย่าง** — โค้ดจาก csc350 พร้อม comment อธิบาย
3. **ลงมือทำ** — เขียนเองโดยไม่ copy (มีโครงให้เติม)
4. **ทดสอบ** — รันแล้วควรเห็นอะไร
5. **คำถามอาจารย์** — ตอบได้ทันทีหลังทำ step นี้
