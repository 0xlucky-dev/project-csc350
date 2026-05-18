# Database Setup — Game Rental Shop

## 🎯 สรุป

โปรเจคนี้ใช้ **Prisma + SQLite** พร้อม **pre-seeded database (`data.db`)** ที่มีข้อมูลเริ่มต้นครบถ้วน

**คุณไม่ต้อง setup database ใดๆ ทั้งสิ้น!** แค่ clone repo มาก็ใช้งานได้เลย

---

## 📦 ข้อมูลใน `data.db`

ไฟล์ `packages/shared/prisma/data.db` (6.09 MB) มีข้อมูล:

### 1. Admin User
- **Username:** `admin`
- **Password:** `admin123`
- **Role:** `super_admin`

### 2. Rental Prices (3 types)
| Type | Price | Duration | Description |
|------|-------|----------|-------------|
| ps5_own | 150 บาท | 30 วัน | PS5 (เครื่องตัวเอง) |
| ps5_shop | 100 บาท | 30 วัน | PS5 (เครื่องร้าน) |
| ps4 | 80 บาท | 30 วัน | PS4 |

### 3. Settings
- `contact_url`: https://line.me/R/ti/p/@700pgxfz
- `line_url`: null
- `facebook_url`: null

### 4. Games (15,385 เกม)
- Import จาก `csc350/game-store-catalog`
- ลบเกมซ้ำแล้ว (เกมที่มี "Digital" ต่อท้ายซ้ำกับเกมปกติ)
- มีทั้ง PS5 และ PS4
- มี image URL, PlayStation Store URL

---

## 🚀 Quick Start

```bash
# 1. Clone repo
git clone <repo-url>
cd 350

# 2. Install dependencies
npm install

# 3. Generate Prisma Client
cd packages/shared
npx prisma generate

# 4. เสร็จ! ดู database ด้วย Prisma Studio
npx prisma studio
```

เปิด browser ที่ http://localhost:5555 จะเห็นข้อมูลทั้งหมด

---

## 🔧 สร้าง Database ใหม่ (Optional)

ถ้าต้องการสร้าง `data.db` ใหม่:

```bash
cd packages/shared

# 1. ลบ data.db เก่า
rm prisma/data.db

# 2. สร้าง database ใหม่
npx prisma db push

# 3. ใส่ข้อมูลเริ่มต้น (admin + prices + settings + games)
npx tsx prisma/generate-db.ts
```

**หมายเหตุ:** ต้องมี `csc350/game-store-catalog` ถึงจะ import เกมได้

---

## 📊 Database Schema

ดูรายละเอียดใน `packages/shared/prisma/schema.prisma`

**Tables:**
- `accounts` — ไอดี PlayStation
- `games` — เกม
- `account_games` — ความสัมพันธ์ระหว่างไอดีกับเกม
- `rental_prices` — ราคาเช่า
- `admin_users` — ผู้ใช้ admin
- `settings` — การตั้งค่าระบบ

---

## 🌐 Production Database

ตอน deploy production แนะนำใช้:

### Option 1: Turso (SQLite Cloud) — แนะนำ
- ฟรี 500 MB
- ใช้ได้กับ Prisma
- Setup ง่าย

### Option 2: PlanetScale (MySQL)
- ฟรี 5 GB
- ต้องแก้ schema จาก SQLite เป็น MySQL
- ต้องแก้ API routes ให้รองรับ MySQL

ดูรายละเอียดใน `docs/ball/STEP-2.3-production-database.md`

---

## ❓ FAQ

### Q: ทำไมใช้ SQLite แทน MySQL?
A: เพื่อความง่ายในการ setup ไม่ต้องติดตั้ง MySQL server และมี pre-seeded database ที่ commit ใน repo ได้

### Q: SQLite ใช้ production ได้ไหม?
A: ได้ ถ้าใช้ Turso (SQLite cloud) แต่ถ้า deploy บน Vercel แบบปกติ database จะ reset ทุกครั้งที่ deploy

### Q: ถ้าต้องการใช้ MySQL ต้องทำยังไง?
A: ต้องแก้ `schema.prisma` และ API routes ทั้งหมด ดูรายละเอียดใน `docs/GAPS_AND_ISSUES.md`

### Q: ข้อมูลเกมมาจากไหน?
A: Import จาก `csc350/game-store-catalog` ซึ่งเป็น JSON files ที่ scrape มาจาก PlayStation Store

---

## 📝 สรุป

- ✅ ไม่ต้อง setup database
- ✅ มีข้อมูลเริ่มต้นครบถ้วน
- ✅ Clone มาก็ใช้ได้เลย
- ✅ ดูข้อมูลด้วย Prisma Studio ได้ทันที

**Happy coding! 🎮**
