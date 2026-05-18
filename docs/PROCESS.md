# Game Rental Project — Process Overview

## 🗺️ Road Map Path

```
STEP 0.6 — Types
    ↓
STEP 0.7 — Validators
    ↓
STEP 0.8 — Database (Prisma)
    ↓
STEP 0.9 — JWT
    ↓
STEP 0.10 — Middleware
    ↓
STEP 0.11 — Customer API
    ↓
STEP 0.12 — Admin API
    ↓
STEP 0.12b — Additional API Routes
    ↓
STEP 0.13 — Page Stubs
    ↓
STEP 0.14 — Setup
    ↓
PHASE 0 ✅ บอลทำเสร็จแล้ว push ขึ้น GitHub
    ↓
┌─────────────────────────────────────────────────────────┐
│ PHASE 1A (ตัส) + PHASE 1B (ไผ่) — ทำขนานกัน            │
│                                                         │
│ ตัส:                          ไผ่:                      │
│ STEP 1A.1 — Header            STEP 1B.1 — Schema       │
│ STEP 1A.2 — Footer            STEP 1B.2 — Migrate+Seed │
│ STEP 1A.3 — Hero              STEP 1B.3 — Layout+CSS   │
│ STEP 1A.4 — Drawer            STEP 1B.4 — Dashboard    │
│ STEP 1A.5 — StatusBadge       STEP 1B.5a — Accounts    │
│ STEP 1A.6 — GameThumbnail     STEP 1B.5b — Modal       │
│ STEP 1A.7 — GameGrid          STEP 1B.5c — Main        │
│ STEP 1A.8 — PriceStatusCard   STEP 1B.6a — Games       │
│ STEP 1A.9 — PricingTable      STEP 1B.6b — Games Main  │
│ STEP 1A.10 — ContactButton    STEP 1B.7 — Users        │
│ STEP 1A.11 — AccountCard      STEP 1B.8 — Prices       │
│ STEP 1A.12 — AccountGrid      STEP 1B.9 — Settings     │
│ STEP 1A.13 — Search           STEP 1B.10 — Login       │
│ STEP 1A.14 — Layout+CSS                                │
│ STEP 1A.15 — Home Page                                 │
│ STEP 1A.16 — Integration (รอบอล generate เสร็จ)        │
│ STEP 1A.17 — Detail Page                               │
└─────────────────────────────────────────────────────────┘
    ↓
PHASE 2 — Integration (บอล)
    ↓
STEP 2.1 — Vercel Setup
    ↓
STEP 2.2 — Custom Domain (Optional)
    ↓
STEP 2.3 — Production Database (Optional)
    ↓
🎉 Production Ready
```

---

## 📁 File Structure

```
.
├── .env                                    # ตั้งค่า DATABASE_URL และ JWT_SECRET
├── .gitignore                              # ยกเว้น data.db ให้ commit
├── package.json                            # Root scripts (db:studio, db:generate, db:push)
├── check-db.js                             # ตรวจสอบข้อมูลใน database
│
├── apps/
│   ├── customer/                           # Next.js app สำหรับลูกค้า
│   │   ├── src/app/
│   │   │   ├── api/                        # API routes สำหรับลูกค้า
│   │   │   ├── detail/[game_id]/           # หน้ารายละเอียดเกม
│   │   │   ├── layout.tsx                  # Root layout
│   │   │   ├── page.tsx                    # หน้าแรก
│   │   │   └── globals.css                 # Global styles
│   │   ├── public/                         # Static assets
│   │   ├── package.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.ts
│   │   └── tsconfig.json
│   │
│   └── admin/                              # Next.js app สำหรับแอดมิน
│       ├── src/app/
│       │   ├── api/admin/                  # API routes สำหรับแอดมิน
│       │   ├── dashboard/                  # หน้า dashboard และ CRUD
│       │   ├── login/                      # หน้า login
│       │   ├── layout.tsx                  # Root layout
│       │   ├── page.tsx                    # Redirect ไป login
│       │   └── globals.css                 # Global styles
│       ├── src/lib/jwt.ts                  # JWT utilities
│       ├── src/middleware.ts               # Auth middleware
│       ├── public/                         # Static assets
│       ├── package.json
│       ├── next.config.js
│       ├── tailwind.config.ts
│       └── tsconfig.json
│
├── packages/
│   └── shared/                             # Shared package สำหรับ types, validators, db
│       ├── src/
│       │   └── index.ts                    # Export types, validators, db client
│       ├── prisma/
│       │   ├── schema.prisma               # Prisma schema (SQLite)
│       │   ├── data.db                     # Pre-seeded database (15,446 games)
│       │   ├── generate-db.ts              # Script สร้าง/seed database
│       │   ├── cleanup-duplicates.ts       # Script ลบเกมซ้ำ
│       │   └── vacuum.ts                   # Script optimize database
│       ├── package.json                    # Scripts (db:seed, db:push, db:studio)
│       ├── tsconfig.json
│       └── README.md                       # Database documentation
│
└── docs/                                   # Documentation
    ├── ball/                               # Phase 0 + Phase 2 (บอล)
    │   ├── STEP-0.6-types.md
    │   ├── STEP-0.7-validators.md
    │   ├── STEP-0.8-db.md
    │   ├── STEP-0.9-jwt.md
    │   ├── STEP-0.10-middleware.md
    │   ├── STEP-0.11-customer-api.md
    │   ├── STEP-0.12-admin-api.md
    │   ├── STEP-0.12b-additional-api-routes.md
    │   ├── STEP-0.13-pages.md
    │   ├── STEP-0.14-setup.md
    │   ├── STEP-2.1-vercel-setup.md
    │   ├── STEP-2.2-custom-domain.md
    │   ├── STEP-2.3-production-database.md
    │   └── README.md
    │
    ├── tus/                                # Phase 1A (ตัส) — Customer Frontend
    │   ├── STEP-1A.1-header.md
    │   ├── STEP-1A.2-footer.md
    │   ├── STEP-1A.3-hero.md
    │   ├── STEP-1A.4-drawer.md
    │   ├── STEP-1A.5-status-badge.md
    │   ├── STEP-1A.6-game-thumbnail.md
    │   ├── STEP-1A.7-game-grid.md
    │   ├── STEP-1A.8-price-status-card.md
    │   ├── STEP-1A.9-pricing-table.md
    │   ├── STEP-1A.10-contact-button.md
    │   ├── STEP-1A.11-account-card.md
    │   ├── STEP-1A.12-account-grid.md
    │   ├── STEP-1A.13-account-grid-search.md
    │   ├── STEP-1A.14-layout-css.md
    │   ├── STEP-1A.15-home-page.md
    │   ├── STEP-1A.16-integration.md
    │   ├── STEP-1A.17-detail-page.md
    │   └── README.md
    │
    ├── phai/                               # Phase 1B (ไผ่) — Admin Frontend
    │   ├── STEP-1B.1-schema.md
    │   ├── STEP-1B.2-migrate-seed.md
    │   ├── STEP-1B.3-layout.md
    │   ├── STEP-1B.4-dashboard-overview.md
    │   ├── STEP-1B.5a-accounts-types-helpers.md
    │   ├── STEP-1B.5b-accounts-modal-dialog.md
    │   ├── STEP-1B.5c-accounts-main.md
    │   ├── STEP-1B.6a-games-components.md
    │   ├── STEP-1B.6b-games-main.md
    │   ├── STEP-1B.7-users-page.md
    │   ├── STEP-1B.8-prices-page.md
    │   ├── STEP-1B.9-settings-page.md
    │   ├── STEP-1B.10-login-page.md
    │   └── README.md
    │
    ├── PROCESS.md                          # Road map และ file structure (ไฟล์นี้)
    ├── SUMMARY.md                          # สรุปความคืบหน้า
    ├── DATABASE.md                         # Database documentation
    ├── TODO.md                             # Tasks ที่ยังต้องทำ
    ├── GAPS_AND_ISSUES.md                  # ความแตกต่างกับ csc350
    └── DETAILED_REVIEW.md                  # รีวิวรายละเอียด
```

---

## 🚀 Dev Server

รัน `npm run dev` ครั้งเดียว จะเปิดทั้ง 2 apps:
- Customer: http://localhost:7000
- Admin: http://localhost:7001
