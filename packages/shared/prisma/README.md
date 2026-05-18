# Prisma Database — Game Rental Shop

## 📦 Pre-seeded Database

โปรเจคนี้มี **`data.db`** พร้อมใช้งานแล้ว ไม่ต้อง setup database ใดๆ

### ข้อมูลที่มีอยู่ใน `data.db`:

- ✅ **Admin User:** username `admin`, password `admin123`
- ✅ **Rental Prices:** 3 types (PS5 Own, PS5 Shop, PS4)
- ✅ **Settings:** contact_url และอื่นๆ
- ✅ **Games:** 15,385 เกมจาก `csc350/game-store-catalog` (ลบเกมซ้ำแล้ว)

### วิธีใช้งาน:

1. Clone repo
2. รัน `npm install`
3. รัน `npx prisma generate` (ใน `packages/shared`)
4. เสร็จ! ใช้งานได้เลย

### ดู Database ด้วย Prisma Studio:

```bash
cd packages/shared
npx prisma studio
```

เปิด browser ที่ http://localhost:5555 จะเห็นข้อมูลทั้งหมด

---

## 🔧 สร้าง Database ใหม่ (ถ้าต้องการ)

ถ้าต้องการสร้าง `data.db` ใหม่:

```bash
cd packages/shared

# 1. ลบ data.db เก่า (ถ้ามี)
rm prisma/data.db

# 2. สร้าง database ใหม่
npx prisma db push

# 3. ใส่ข้อมูลเริ่มต้น
npx tsx prisma/generate-db.ts
```

**หมายเหตุ:** ต้องมี `csc350/game-store-catalog` ถึงจะ import เกมได้ ถ้าไม่มีจะได้แค่ admin user + prices + settings

---

## 📁 ไฟล์ที่สำคัญ

- `schema.prisma` — Prisma schema (SQLite)
- `data.db` — Database file พร้อมข้อมูล (6.16 MB)
- `generate-db.ts` — Script สร้าง database + seed ข้อมูล
- `seed.ts` — Seed script (ใช้โดย `prisma db seed`)

---

## 🚀 Production Database

ตอน deploy production แนะนำใช้:
- **Turso** (SQLite cloud) — ฟรี 500 MB
- **PlanetScale** (MySQL) — ต้องแก้ schema เป็น MySQL

ดูรายละเอียดใน `docs/ball/STEP-2.3-production-database.md`
