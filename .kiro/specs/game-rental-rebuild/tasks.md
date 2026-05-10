# Tasks — Game Rental Rebuild

## Phase 0 — บอลทำคนเดียว (Setup โครงสร้าง)

- [x] 0.1 สร้าง root `package.json` + `turbo.json`
- [x] 0.2 สร้าง `packages/shared/` (package.json, tsconfig, prisma/schema.prisma โครงเปล่า)
- [x] 0.3 สร้าง `apps/customer/` (package.json, tsconfig, tailwind, next.config, globals.css โครงเปล่า)
- [x] 0.4 สร้าง `apps/admin/` (package.json, tsconfig, tailwind, next.config, globals.css โครงเปล่า)
- [x] 0.5 copy assets (logo, background, fonts) จาก csc350
- [x] 0.6 เขียน `packages/shared/src/types.ts` → ดู docs/ball/STEP-0.6-types.md
- [x] 0.7 เขียน `packages/shared/src/validators.ts` → ดู docs/ball/STEP-0.7-validators.md
- [x] 0.8 เขียน `packages/shared/src/db.ts` → ดู docs/ball/STEP-0.8-db.md
- [x] 0.9 เขียน `apps/admin/src/lib/jwt.ts` → ดู docs/ball/STEP-0.9-jwt.md
- [x] 0.10 เขียน `apps/admin/src/middleware.ts` → ดู docs/ball/STEP-0.10-middleware.md
- [x] 0.11 เขียน Customer API routes (accounts, prices, settings/contact)
- [x] 0.12 เขียน Admin API routes (auth/login, accounts, games, prices, settings, users)
- [x] 0.13 สร้าง page.tsx โครงเปล่าทุกหน้า → ดู docs/ball/STEP-0.13-pages.md
- [ ] 0.14 `npm install` + `npx prisma generate` ทดสอบว่า build ผ่าน
- [ ] 0.15 เขียน `docs/TEACH_BALL.md` (คู่มือ Phase 0)

## Phase 1A — ตัสทำ Customer UI

- [ ] 1A.1 `tailwind.config.ts` — กำหนดสีตาม csc350
- [ ] 1A.2 `globals.css` — animated bg, stars, orbs, glass, glow
- [ ] 1A.3 `layout.tsx` — โหลด font FC Sara Samkan
- [ ] 1A.4 `Header.tsx`
- [ ] 1A.5 `HeroSection.tsx`
- [ ] 1A.6 `Footer.tsx`
- [ ] 1A.7 `MobileDrawer.tsx`
- [ ] 1A.8 `StatusBadge.tsx`
- [ ] 1A.9 `PriceStatusCard.tsx`
- [ ] 1A.10 `ContactButton.tsx` (1 ปุ่ม)
- [ ] 1A.11 `GameThumbnail.tsx`
- [ ] 1A.12 `GameGrid.tsx`
- [ ] 1A.13 `AccountCard.tsx`
- [ ] 1A.14 `AccountGrid.tsx`
- [ ] 1A.15 `AccountGridWithSearch.tsx`
- [ ] 1A.16 เชื่อม `page.tsx` กับ components

## Phase 1B — ไผ่ทำ Database + Admin UI (ทำพร้อมกับ 1A)

- [ ] 1B.1 เขียน `prisma/schema.prisma` ครบทุก model
- [ ] 1B.2 `npx prisma migrate dev --name init`
- [ ] 1B.3 `login/page.tsx`
- [ ] 1B.4 `dashboard/layout.tsx`
- [ ] 1B.5 `dashboard/page.tsx`
- [ ] 1B.6 `dashboard/accounts/page.tsx`
- [ ] 1B.7 `dashboard/games/page.tsx`
- [ ] 1B.8 `dashboard/prices/page.tsx`
- [ ] 1B.9 `dashboard/settings/page.tsx`
- [ ] 1B.10 `dashboard/users/page.tsx`

## Phase 2 — บอลเชื่อมทุกอย่าง

- [ ] 2.1 สร้าง admin user คนแรกผ่าน Prisma Studio
- [ ] 2.2 ทดสอบ login flow
- [ ] 2.3 ทดสอบ customer หน้าแรก
- [ ] 2.4 ทดสอบ admin CRUD ทั้งหมด
- [ ] 2.5 push Git

## Phase 3 — คู่มือสอน

- [ ] 3.1 เขียน `docs/TEACH_TAS.md` ครบทุก step
- [ ] 3.2 เขียน `docs/TEACH_PHAI.md` ครบทุก step
- [ ] 3.3 ซ้อมใหญ่ — บอลยิงคำถามใส่ตัสและไผ่
