# Requirements — Game Rental Rebuild

## ภาพรวม

สร้างโปรเจค **game-rental** ใหม่จาก 0 โดยมีฟังก์ชั่นและหน้าตา UI เหมือน `csc350/` เป๊ะทุกอย่าง
เปลี่ยนแค่ database จาก MySQL → SQLite + Prisma และจัดโครงสร้างไฟล์ให้ค้นหาง่ายขึ้น

**วิธีสอน:** Hybrid — อธิบายก่อนว่าทำอะไร แล้วให้ลงมือเขียนเอง มีตัวอย่างให้ดูแต่ต้องพิมพ์เอง

---

## ทีม

| คน | หน้าที่ | ไฟล์ที่ดูแล |
|----|---------|------------|
| **บอล** | Backend, API, Auth, Setup | `packages/shared/`, `apps/*/src/app/api/`, `middleware.ts`, `lib/` |
| **ตัส** | Customer UI, Components, CSS | `apps/customer/src/components/`, `globals.css`, `tailwind.config.ts` |
| **ไผ่** | Database Schema, Admin UI | `packages/shared/prisma/`, `apps/admin/src/app/` |

---

## Requirements

### R1 — โครงสร้างโปรเจค (บอล)

- [ ] R1.1 Monorepo ด้วย Turborepo เหมือน csc350 (`turbo.json`, root `package.json`)
- [ ] R1.2 `apps/customer/` รันที่ port 7000
- [ ] R1.3 `apps/admin/` รันที่ port 7001
- [ ] R1.4 `packages/shared/` เก็บ Prisma schema, types, validators
- [ ] R1.5 `npm run dev` ที่ root รัน 2 apps พร้อมกัน

### R2 — Database (ไผ่)

- [ ] R2.1 Prisma schema มีตาราง `Account` (id, account_number, price_ps5_own/shop/ps4, status_ps5_own/shop/ps4, rented_until_ps5_own/shop/ps4, notes)
- [ ] R2.2 Prisma schema มีตาราง `Game` (id, title, title_en, image_url, thumbnail_url, playstation_url, genre)
- [ ] R2.3 Prisma schema มีตาราง `AccountGame` (junction table many-to-many)
- [ ] R2.4 Prisma schema มีตาราง `RentalPrice` (id, rental_type, price, duration_days, is_active)
- [ ] R2.5 Prisma schema มีตาราง `AdminUser` (id, username, password_hash, role, is_active, last_login)
- [ ] R2.6 Prisma schema มีตาราง `Setting` (id, setting_key, setting_value, description, data_type)
- [ ] R2.7 `npx prisma migrate dev` สร้าง SQLite database ได้สำเร็จ

### R3 — Shared Package (บอล)

- [ ] R3.1 `packages/shared/src/types.ts` มี TypeScript types ครบ (Account, Game, RentalPrice, ContactSettings, ApiSuccess, ApiError)
- [ ] R3.2 `packages/shared/src/validators.ts` มี Zod schemas (loginSchema, accountSchema, gameSchema, priceUpdateSchema)
- [ ] R3.3 `packages/shared/src/db.ts` สร้าง PrismaClient singleton

### R4 — Customer App UI (ตัส)

- [ ] R4.1 `tailwind.config.ts` กำหนดสี theme เหมือน csc350 (background, accent-blue, text-primary ฯลฯ)
- [ ] R4.2 `globals.css` มี animated background, stars, orbs, glass effect, glow-on-hover เหมือน csc350
- [ ] R4.3 `Header.tsx` — logo `/shop_logo.png` + nav + hamburger mobile เหมือน csc350
- [ ] R4.4 `HeroSection.tsx` — logo `/logo.png` ลอยได้ + ชื่อ gradient เหมือน csc350
- [ ] R4.5 `Footer.tsx` — copyright เหมือน csc350
- [ ] R4.6 `MobileDrawer.tsx` — slide-in drawer เหมือน csc350
- [ ] R4.7 `StatusBadge.tsx` — badge ว่าง (เขียว) / ไม่ว่าง (ส้ม) เหมือน csc350
- [ ] R4.8 `PriceStatusCard.tsx` — แสดงราคา + สถานะ + วันเหลือ เหมือน csc350
- [ ] R4.9 `ContactButton.tsx` — ปุ่มติดต่อ **1 ปุ่ม** (ไม่แยก LINE/Facebook เหมือน csc350 แต่ปรับให้เหลือปุ่มเดียว)
- [ ] R4.10 `GameThumbnail.tsx` — รูปเกม + hover title overlay + error fallback เหมือน csc350
- [ ] R4.11 `GameGrid.tsx` — grid รูปเกม responsive เหมือน csc350
- [ ] R4.12 `AccountCard.tsx` — การ์ดไอดี ประกอบจาก components ข้างบน เหมือน csc350
- [ ] R4.13 `AccountGrid.tsx` — grid 1/2/3 columns เหมือน csc350
- [ ] R4.14 `AccountGridWithSearch.tsx` — autocomplete search + tag filter เหมือน csc350
- [ ] R4.15 `page.tsx` (customer home) — fetch 3 APIs พร้อมกัน แสดง HeroSection + AccountGridWithSearch
- [ ] R4.16 `detail/[game_id]/page.tsx` — หน้ารายละเอียดไอดี เหมือน csc350

### R5 — Customer API (บอล)

- [ ] R5.1 `GET /api/accounts` — ดึง accounts ทั้งหมดพร้อม games (Prisma แทน MySQL)
- [ ] R5.2 `GET /api/prices` — ดึง rental_prices ที่ is_active = true
- [ ] R5.3 `GET /api/settings/contact` — ดึง contact_url, line_url, facebook_url จาก settings

### R6 — Admin Auth (บอล)

- [ ] R6.1 `lib/jwt.ts` — `signToken()` และ `verifyToken()` ด้วย jose เหมือน csc350
- [ ] R6.2 `middleware.ts` — ตรวจ JWT ก่อนเข้า `/dashboard/*` และ `/api/admin/*` เหมือน csc350
- [ ] R6.3 `POST /api/admin/auth/login` — รับ username/password, bcrypt compare, return JWT เหมือน csc350

### R7 — Admin API (บอล)

- [ ] R7.1 `GET/POST /api/admin/accounts` — list + create account
- [ ] R7.2 `PUT/DELETE /api/admin/accounts/[id]` — update + delete account
- [ ] R7.3 `GET/POST /api/admin/games` — list + create game
- [ ] R7.4 `DELETE /api/admin/games/[id]` — delete game
- [ ] R7.5 `GET /api/admin/games/search?q=` — autocomplete search เหมือน csc350
- [ ] R7.6 `GET/PUT /api/admin/prices` + `PUT /api/admin/prices/[id]`
- [ ] R7.7 `GET/PUT /api/admin/settings` + `PUT /api/admin/settings/[key]`
- [ ] R7.8 `GET/POST /api/admin/users` + `PUT/DELETE /api/admin/users/[id]`

### R8 — Admin UI (ไผ่)

- [ ] R8.1 `login/page.tsx` — form username/password, POST ไป `/api/admin/auth/login`, เก็บ cookie เหมือน csc350
- [ ] R8.2 `dashboard/layout.tsx` — sidebar desktop + drawer mobile + logo `/shop_logo.png` เหมือน csc350
- [ ] R8.3 `dashboard/page.tsx` — stat cards (ทั้งหมด/เช่า/ใกล้หมด) + grid ไอดี เหมือน csc350
- [ ] R8.4 `dashboard/accounts/page.tsx` — CRUD ไอดี + game autocomplete + collage preview เหมือน csc350
- [ ] R8.5 `dashboard/games/page.tsx` — เพิ่มเกม + ตารางเกม + ลบ เหมือน csc350
- [ ] R8.6 `dashboard/prices/page.tsx` — inline edit ราคา 3 ประเภท เหมือน csc350
- [ ] R8.7 `dashboard/settings/page.tsx` — inline edit settings เหมือน csc350
- [ ] R8.8 `dashboard/users/page.tsx` — จัดการ admin users เหมือน csc350

### R9 — Assets

- [ ] R9.1 copy `shop_logo.png`, `logo.png`, `background.png` จาก csc350 ไปที่ `apps/customer/public/`
- [ ] R9.2 copy `shop_logo.png` ไปที่ `apps/admin/public/`
- [ ] R9.3 copy fonts จาก csc350 ไปที่ `apps/customer/public/fonts/`

### R10 — คู่มือสอน

- [ ] R10.1 `docs/TEACH_BALL.md` — คู่มือบอลทำ Phase 0 (setup + API + auth) ทีละ step
- [ ] R10.2 `docs/TEACH_TAS.md` — คู่มือบอลสอนตัส (Tailwind + components) ทีละ step
- [ ] R10.3 `docs/TEACH_PHAI.md` — คู่มือบอลสอนไผ่ (Prisma schema + admin UI) ทีละ step
