# Phai — Database + Admin Dashboard

## ภาพรวม

Phai รับผิดชอบ:
1. **Database Schema** (Prisma + SQLite)
2. **Seed Data** (admin user + games)
3. **Admin Dashboard** ทุกหน้า (port 7001)

---

## Steps ทั้งหมด

### Phase 1B.1 - 1B.2 (ทำได้เลย ไม่ต้องรอใคร)

1. **STEP-1B.1**: เขียน schema.prisma
2. **STEP-1B.2**: Migrate + Seed data

**→ HANDOFF**: Push แล้วแจ้ง Ball → Ball รัน `prisma generate`

### Phase 1B.3 - 1B.10 (รอ Ball)

3. **STEP-1B.3**: Admin layout + sidebar
4. **STEP-1B.4**: Dashboard overview page
5. **STEP-1B.5**: Accounts management page
6. **STEP-1B.6**: Games management page
7. **STEP-1B.7**: Users management page
8. **STEP-1B.8**: Prices management page
9. **STEP-1B.9**: Settings management page
10. **STEP-1B.10**: Login page

---

## ⚠️ ข้อควรระวังสำคัญ

### 1. **Dependencies — ต้องรอบอล (Ball) ทำเสร็จก่อน**

**ก่อนเริ่ม 1B.3-1B.10 ต้องมี:**
- ✅ Phase 0 ของบอลเสร็จ (Types, Validators, Prisma Schema, API Routes)
- ✅ บอลรัน `prisma generate` แล้ว (หลัง 1B.2)
- ✅ มีไฟล์ `apps/admin/public/shop_logo.png` (copy จาก csc350)

**ถ้าไม่มีจะเกิด error:**
- Import `@game-rental/shared` ไม่ได้ → TypeScript error
- Fetch API ไม่ได้ → Runtime error (404)
- Image ไม่แสดง → Next.js error

### 2. **Browser Support**

**Date/Time Input:**
- ✅ Support: Chrome, Edge, Safari (ใหม่)
- ❌ ไม่ Support: Firefox (บางรุ่น), Safari (เก่า)

### 3. **Import Path ต้องถูกต้อง**

```tsx
// ✅ ถูก
import type { Game, Account } from '@game-rental/shared'

// ❌ ผิด
import { Game } from '@ninja-shop/shared'
```

### 4. **Folder Structure — ต้องสร้างโฟลเดอร์ก่อน**

```bash
mkdir -p apps/admin/src/app/dashboard
mkdir -p apps/admin/src/app/dashboard/accounts
mkdir -p apps/admin/src/app/dashboard/games
mkdir -p apps/admin/src/app/dashboard/users
mkdir -p apps/admin/src/app/dashboard/prices
mkdir -p apps/admin/src/app/dashboard/settings
mkdir -p apps/admin/src/app/login
```

---

## วิธีทำ

### Phase 1 (1B.1-1B.2)

1. Clone โปรเจคจาก GitHub
2. ทำ STEP-1B.1 (เขียน schema.prisma)
3. ทำ STEP-1B.2 (migrate + seed)
4. **Push code** แล้วแจ้ง Ball

### Phase 2 (1B.3-1B.10)

5. รอ Ball แจ้งว่า `prisma generate` เสร็จ
6. Pull code ล่าสุด
7. **ตรวจสอบว่าพร้อม:**
   ```bash
   # ตรวจสอบว่า shared package build แล้ว
   cd packages/shared
   npm run build
   
   # ตรวจสอบว่ามี Prisma Client
   ls node_modules/.prisma/client
   
   # ตรวจสอบว่ามี shop_logo.png
   ls apps/admin/public/shop_logo.png
   
   # ตรวจสอบว่า API routes มี
   ls apps/admin/src/app/api/admin/accounts/route.ts
   ```
8. ทำ STEP-1B.3 ถึง 1B.10 ตามลำดับ
9. Push code final

---

## ตรวจสอบ

### หลัง STEP-1B.2

```bash
cd packages/shared
npx prisma studio
```

เปิด http://localhost:5555 ควรเห็น:
- admin_users: 1 user (admin/admin123)
- games: หลายร้อยเกม
- accounts: 5 accounts
- rental_prices: 3 prices
- settings: 3 settings

### หลัง STEP-1B.10

```bash
npm run dev
```

เปิด http://localhost:7001/login:
- Login: admin / admin123
- ควร redirect ไป /dashboard
- ทดสอบทุกหน้า: ภาพรวม, ไอดี, เกม, ผู้ใช้, ราคา, ตั้งค่า

---

## Files ที่สร้าง

```
packages/shared/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── data.db (auto-generated)

apps/admin/src/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── login/
│   │   └── page.tsx
│   └── dashboard/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── accounts/
│       │   └── page.tsx
│       ├── games/
│       │   └── page.tsx
│       ├── users/
│       │   └── page.tsx
│       ├── prices/
│       │   └── page.tsx
│       └── settings/
│           └── page.tsx
```
