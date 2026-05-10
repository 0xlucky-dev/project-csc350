# PROCESS.md — Workflow ทั้งโปรเจค

อัพเดทล่าสุด: ตรวจจากไฟล์จริงในโปรเจค

---

## สถานะปัจจุบัน

| ไฟล์/โฟลเดอร์ | สถานะ |
|---------------|-------|
| `packages/shared/src/types.ts` | ✅ เสร็จ |
| `packages/shared/src/validators.ts` | ✅ เสร็จ |
| `packages/shared/src/db.ts` | ✅ เสร็จ |
| `packages/shared/src/index.ts` | ✅ เสร็จ |
| `packages/shared/prisma/schema.prisma` | ⏳ โครงเปล่า รอไผ่ |
| `apps/admin/src/lib/jwt.ts` | ✅ เสร็จ |
| `apps/admin/src/middleware.ts` | ✅ เสร็จ |
| `apps/admin/src/app/api/admin/**` | ✅ เสร็จ (รอ prisma generate) |
| `apps/customer/src/app/api/**` | ✅ เสร็จ (รอ prisma generate) |
| `apps/admin/src/app/page.tsx` | ✅ โครงเปล่า |
| `apps/admin/src/app/login/page.tsx` | ✅ โครงเปล่า |
| `apps/admin/src/app/dashboard/**` | ✅ โครงเปล่า |
| `apps/customer/src/app/page.tsx` | ✅ โครงเปล่า |
| `apps/customer/src/app/detail/[game_id]/page.tsx` | ✅ โครงเปล่า |
| `apps/customer/src/components/**` | ❌ ยังไม่มีโฟลเดอร์นี้เลย รอตัส |
| `apps/customer/public/fonts/` | ❌ ว่างอยู่ รอ copy fonts |
| `node_modules/` | ✅ npm install แล้ว |
| `@prisma/client` (generated) | ❌ ยังไม่ generate รอ schema |

---

## PHASE 0 — บอล ✅ เสร็จแล้ว

**ทำอะไร:** สร้างโครงสร้างโปรเจคทั้งหมด เขียน shared code และ API routes ทุกตัว

**ไฟล์ที่สร้าง:**
- root: `package.json`, `turbo.json`, `.env`, `.env.example`, `.gitignore`
- `packages/shared/src/`: `types.ts`, `validators.ts`, `db.ts`, `index.ts`
- `apps/admin/src/lib/jwt.ts`
- `apps/admin/src/middleware.ts`
- `apps/admin/src/app/api/admin/` — ทุก route (login, accounts, games, prices, settings, users)
- `apps/customer/src/app/api/` — ทุก route (accounts, prices, settings/contact)
- page.tsx โครงเปล่าทุกหน้า
- `docs/ball/STEP-0.6` ถึง `STEP-0.14`
- `docs/phai/README.md`, `STEP-1B.1`, `STEP-1B.2`

**ข้อจำกัดที่ยังค้างอยู่:**
- API routes ทุกตัวที่ใช้ `prisma.xxx` จะมี TypeScript error เพราะ `@prisma/client` ยังไม่ generate
- error เหล่านี้จะหายเองหลังไผ่ทำ 1B.1+1B.2 และบอลรัน `prisma generate`

**push แล้ว:** `https://github.com/0xlucky-dev/project-csc350`

---

## PHASE 1 — ทำพร้อมกัน (ไผ่ + ตัส)

ทั้งสองคน clone repo แล้วทำได้เลยโดยไม่ต้องรอกัน

---

### ไผ่ — Phase 1B (Database + Admin UI)

**clone:**
```bash
git clone https://github.com/0xlucky-dev/project-csc350
cd project-csc350
cp .env.example .env
npm install
```

#### 1B.1 — เขียน `packages/shared/prisma/schema.prisma`
- ดู: `docs/phai/STEP-1B.1-schema.md`
- เขียน 6 model: Account, Game, AccountGame, RentalPrice, AdminUser, Setting
- **ต้องทำก่อน 1B.2**

#### 1B.2 — รัน prisma migrate + seed ข้อมูล
- ดู: `docs/phai/STEP-1B.2-migrate.md`
- รัน `npx prisma migrate dev --name init` ใน `packages/shared/`
- เปิด Prisma Studio seed ข้อมูล: RentalPrice 3 rows, Setting 3 rows, AdminUser 1 row
- **push หลังทำเสร็จ → แจ้งบอล**

#### [บอลรับช่วง — ดูหัวข้อ "Handoff 1" ด้านล่าง]

#### 1B.3 — `apps/admin/src/app/login/page.tsx`
- ดู: `docs/phai/` (coming soon จาก Kiro)
- form username + password, POST ไป `/api/admin/auth/login`, เก็บ cookie `admin_token`
- **ต้องรอ Handoff 1 ก่อน** เพราะต้องทดสอบ login จริงได้

#### 1B.4 — `apps/admin/src/app/dashboard/layout.tsx`
- sidebar desktop + drawer mobile + logo

#### 1B.5 — `apps/admin/src/app/dashboard/page.tsx`
- stat cards: จำนวนไอดีทั้งหมด / กำลังเช่า / ใกล้หมดสัญญา

#### 1B.6 — `apps/admin/src/app/dashboard/accounts/page.tsx`
- ตาราง CRUD ไอดี + game autocomplete + collage preview

#### 1B.7 — `apps/admin/src/app/dashboard/games/page.tsx`
- form เพิ่มเกม + ตารางเกมทั้งหมด + ปุ่มลบ

#### 1B.8 — `apps/admin/src/app/dashboard/prices/page.tsx`
- inline edit ราคา 3 ประเภท (ps5_own, ps5_shop, ps4)

#### 1B.9 — `apps/admin/src/app/dashboard/settings/page.tsx`
- inline edit settings (line_url, facebook_url, contact_url)

#### 1B.10 — `apps/admin/src/app/dashboard/users/page.tsx`
- ตาราง admin users + เพิ่ม/ลบ (super_admin เท่านั้น)

**push หลัง 1B.10 เสร็จ → แจ้งบอล**

---

### ตัส — Phase 1A (Customer UI)

**clone:**
```bash
git clone https://github.com/0xlucky-dev/project-csc350
cd project-csc350
cp .env.example .env
npm install
```

**หมายเหตุ:** ตัสทำ 1A.1–1A.15 ได้เลยโดยไม่ต้องรอใคร เพราะเป็น UI components ล้วนๆ ไม่ได้ fetch API จริง

#### 1A.1 — `apps/customer/tailwind.config.ts`
- ดู: `docs/tus/` (coming soon จาก Kiro)
- กำหนดสี: background, secondary-bg, accent-blue, accent-blue2, text-primary, text-secondary, card-bg, border

#### 1A.2 — `apps/customer/src/app/globals.css`
- animated background, stars, orbs, glass effect, glow-on-hover

#### 1A.3 — `apps/customer/src/app/layout.tsx`
- โหลด font FC Sara Samkan จาก `public/fonts/`
- **ต้อง copy fonts ก่อน** — fonts อยู่ใน `csc350/apps/customer/public/fonts/`

#### 1A.4 — `apps/customer/src/components/Header.tsx`
- สร้างโฟลเดอร์ `src/components/` ก่อน
- logo `/shop_logo.png` + nav links + hamburger mobile

#### 1A.5 — `apps/customer/src/components/HeroSection.tsx`
- logo `/logo.png` ลอยได้ + ชื่อร้าน gradient

#### 1A.6 — `apps/customer/src/components/Footer.tsx`
- copyright text

#### 1A.7 — `apps/customer/src/components/MobileDrawer.tsx`
- slide-in drawer จาก hamburger

#### 1A.8 — `apps/customer/src/components/account/StatusBadge.tsx`
- สร้างโฟลเดอร์ `components/account/` ก่อน
- badge สีเขียว (available) / สีส้ม (rented)

#### 1A.9 — `apps/customer/src/components/account/PriceStatusCard.tsx`
- แสดงราคา + สถานะ + วันเหลือ

#### 1A.10 — `apps/customer/src/components/account/ContactButton.tsx`
- 1 ปุ่ม (ใช้ line_url → facebook_url → contact_url ตามลำดับ)

#### 1A.11 — `apps/customer/src/components/account/GameThumbnail.tsx`
- รูปเกม + hover title overlay + error fallback

#### 1A.12 — `apps/customer/src/components/account/GameGrid.tsx`
- grid รูปเกม responsive

#### 1A.13 — `apps/customer/src/components/account/AccountCard.tsx`
- การ์ดไอดี ประกอบจาก StatusBadge + PriceStatusCard + ContactButton + GameGrid

#### 1A.14 — `apps/customer/src/components/account/AccountGrid.tsx`
- grid 1/2/3 columns responsive

#### 1A.15 — `apps/customer/src/components/account/AccountGridWithSearch.tsx`
- autocomplete search + tag filter genre

**push หลัง 1A.15 เสร็จ**

#### 1A.16 — เชื่อม `apps/customer/src/app/page.tsx` กับ components
- **ต้องรอ Handoff 1 ก่อน** เพราะต้อง fetch API จริงได้
- fetch 3 APIs พร้อมกัน: `/api/accounts`, `/api/prices`, `/api/settings/contact`
- render HeroSection + AccountGridWithSearch

**push หลัง 1A.16 เสร็จ → แจ้งบอล**

---

## Handoff 1 — ไผ่ push 1B.2 เสร็จ → บอลรับ

**trigger:** ไผ่ push หลัง `prisma migrate` + seed เสร็จ

**บอลทำ:**
```bash
git pull origin master
cd packages/shared
npx prisma generate
```

ผลที่ควรเห็น: `✔ Generated Prisma Client`

หลังจากนี้:
- TypeScript error ทุกตัวใน API routes จะหายหมด
- ทดสอบ API ด้วย curl หรือ browser:
  - `GET http://localhost:7000/api/accounts` → ควรได้ `{ success: true, data: [] }`
  - `GET http://localhost:7000/api/prices` → ควรได้ราคา 3 รายการ
  - `POST http://localhost:7001/api/admin/auth/login` → ควรได้ token

ถ้า API ทำงานได้ → push → แจ้งตัสและไผ่ว่าพร้อมแล้ว

---

## Handoff 2 — ตัส + ไผ่ push เสร็จทั้งคู่ → บอลรับ

**trigger:** ตัส push 1A.16 เสร็จ และ ไผ่ push 1B.10 เสร็จ

**บอลทำ Phase 2:**
```bash
git pull origin master
```

#### 2.1 — สร้าง admin user จริง
```bash
cd packages/shared
npx prisma studio
```
เปิด `http://localhost:5555` → AdminUser → เพิ่ม user จริง (ถ้ายังไม่มีจาก seed)

#### 2.2 — ทดสอบ login flow จริง
- เปิด `http://localhost:7001`
- login → ควร redirect ไป `/dashboard`
- ตรวจว่า cookie `admin_token` ถูกเซ็ต
- เปิดหน้า dashboard ต่างๆ ควรไม่ redirect กลับ login

#### 2.3 — ทดสอบ customer หน้าแรก
- เปิด `http://localhost:7000`
- ควรเห็น HeroSection + ไอดีทั้งหมด + ราคา
- ทดสอบ search และ filter

#### 2.4 — ทดสอบ admin CRUD ทั้งหมด
- เพิ่มเกม → ตรวจว่าปรากฏในตาราง
- เพิ่มไอดี + เลือกเกม → ตรวจว่าปรากฏในหน้าลูกค้า
- แก้สถานะไอดีเป็น rented → ตรวจว่า badge เปลี่ยนสี
- แก้ราคา → ตรวจว่าหน้าลูกค้าแสดงราคาใหม่
- แก้ line_url → ตรวจว่าปุ่มติดต่อเปลี่ยน URL

#### 2.5 — แก้ bug ที่เจอ → push final

---

## Phase 3 — บอลเขียนคู่มือสอน

หลัง Phase 2 เสร็จ ระบบทำงานได้ครบแล้ว

#### 3.1 — `docs/tus/TEACH_TAS.md`
- คู่มือสอนตัสทำ Phase 1A ทีละ step

#### 3.2 — `docs/phai/TEACH_PHAI.md`
- คู่มือสอนไผ่ทำ Phase 1B ทีละ step

#### 3.3 — ซ้อมใหญ่
- บอลยิงคำถามใส่ตัสและไผ่เพื่อทดสอบความเข้าใจ

---

## สรุป dependency จริง

```
ไผ่ 1B.1 → ไผ่ 1B.2 → [Handoff 1] → บอล prisma generate
                                    → ตัส 1A.16
                                    → ไผ่ 1B.3–1B.10

ตัส 1A.1–1A.15 → ทำได้เลย ไม่ต้องรอใคร

[Handoff 2] ต้องรอ: ตัส 1A.16 + ไผ่ 1B.10 ทั้งคู่เสร็จ
         → บอล Phase 2
         → บอล Phase 3
```

---

## ไฟล์ที่ยังไม่มี ต้องสร้างระหว่างทาง

| ไฟล์ | ใครสร้าง | เมื่อไหร่ |
|------|---------|---------|
| `apps/customer/src/components/` (ทั้งโฟลเดอร์) | ตัส | 1A.4 |
| `apps/customer/public/fonts/*.otf/*.ttf` | ตัส | ก่อน 1A.3 (copy จาก csc350) |
| `packages/shared/prisma/dev.db` | ไผ่ | 1B.2 (auto-generated) |
| `docs/tus/` (ทั้งโฟลเดอร์) | Kiro สร้างให้ | ก่อนตัสเริ่ม |
