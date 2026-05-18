# Step 2.3 — ตั้งค่า Production Database (Optional)

**ทำโดย:** บอล  
**เวลาประมาณ:** 30 นาที

---

## ทำอะไรใน step นี้?

เปลี่ยนจาก `data.db` (SQLite local) เป็น production database จริงๆ

**ทำไมต้องเปลี่ยน?**
- `data.db` ที่ commit ใน repo จะ reset ทุกครั้งที่ deploy ใหม่
- ข้อมูลที่ user เพิ่มจะหายไป
- ไม่เหมาะสำหรับ production จริงๆ

**ตัวเลือก:**
1. **Turso** — SQLite cloud (แนะนำ เพราะใช้ SQLite เหมือนเดิม)
2. **PlanetScale** — MySQL cloud (ต้องแก้ schema เล็กน้อย)
3. **Supabase** — PostgreSQL cloud (ต้องแก้ schema เยอะหน่อย)

Step นี้จะสอนใช้ **Turso** เพราะง่ายที่สุด

---

## ส่วนที่ 1 — สร้าง Turso account + database

**1. สร้าง account:**
- ไปที่ https://turso.tech
- คลิก "Sign Up" → เลือก "Continue with GitHub"
- อนุญาต Turso เข้าถึง GitHub

**2. สร้าง database:**
- คลิก "Create Database"
- ตั้งชื่อ: `game-rental-prod`
- เลือก region ใกล้ที่สุด (เช่น Singapore)
- คลิก "Create"

**3. เก็บ connection string:**
- คลิก database ที่สร้าง
- คัดลอก **Database URL** เช่น:
  ```
  libsql://game-rental-prod-yourname.turso.io
  ```
- คลิก "Create Token" → คัดลอก **Auth Token**

---

## ส่วนที่ 2 — แก้ไข Prisma schema

**เปิดไฟล์:** `packages/shared/prisma/schema.prisma`

**แก้จาก:**
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

**เป็น:**
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
  // Turso support
  directUrl = env("DIRECT_URL")
}
```

**อธิบาย:**

`directUrl` — Turso ต้องใช้ 2 URLs:
- `DATABASE_URL` — สำหรับ query ปกติ (ผ่าน edge network)
- `DIRECT_URL` — สำหรับ migrations (ตรงไปที่ database)

---

## ส่วนที่ 3 — อัพเดท environment variables

**Local (.env):**

แก้ไฟล์ `.env` ที่ root:

```env
# Turso production database
DATABASE_URL="libsql://game-rental-prod-yourname.turso.io"
DIRECT_URL="libsql://game-rental-prod-yourname.turso.io"
TURSO_AUTH_TOKEN="your-auth-token-here"

# JWT secret
JWT_SECRET="your-random-secret-here"
```

**Vercel (Customer App):**

1. ไปที่ Vercel Dashboard → project `game-rental-shop-customer`
2. คลิก "Settings" → "Environment Variables"
3. แก้/เพิ่ม:

| Key | Value | Environment |
|-----|-------|-------------|
| `DATABASE_URL` | `libsql://game-rental-prod-yourname.turso.io` | Production, Preview, Development |
| `DIRECT_URL` | `libsql://game-rental-prod-yourname.turso.io` | Production, Preview, Development |
| `TURSO_AUTH_TOKEN` | `your-auth-token-here` | Production, Preview, Development |

**Vercel (Admin App):**

ทำเหมือน Customer App — ใช้ค่าเดียวกัน

---

## ส่วนที่ 4 — Run migrations

**Local:**

```bash
cd C:\Users\Lucky\Desktop\350\packages\shared

# Generate Prisma Client
npx prisma generate

# Push schema to Turso
npx prisma db push

# Seed data
npx prisma db seed
```

**ผลที่ควรเห็น:**
```
✔ Generated Prisma Client
✔ Database schema pushed
✔ Seeded database
```

---

## ส่วนที่ 5 — Redeploy Vercel

**Customer App:**
1. ไปที่ Vercel Dashboard → project `game-rental-shop-customer`
2. คลิก "Deployments" → คลิก deployment ล่าสุด
3. คลิก "..." → "Redeploy"
4. เลือก "Use existing Build Cache" → คลิก "Redeploy"

**Admin App:**
ทำเหมือน Customer App

**รอ 2–3 นาที** จนกว่า deployment จะเสร็จ

---

## ส่วนที่ 6 — ตรวจสอบว่าถูกต้อง

**Customer App:**
1. เปิด `https://shop.yourdomain.com` (หรือ Vercel URL)
2. ควรเห็น games ที่ seed ไว้
3. ทดสอบค้นหา game

**Admin App:**
1. เปิด `https://admin.yourdomain.com/login` (หรือ Vercel URL)
2. Login ด้วย `admin` / `admin123`
3. ทดสอบเพิ่ม/แก้/ลบ account
4. Refresh หน้า → ข้อมูลควรยังอยู่ (ไม่หาย)

**ถ้ามี error:**
- เช็ค Vercel logs: Project → Deployments → "View Function Logs"
- เช็คว่า environment variables ตั้งถูกต้อง
- เช็คว่า `TURSO_AUTH_TOKEN` ถูกต้อง

---

## หมายเหตุ

**Turso Free Tier:**
- 500 databases
- 9 GB storage
- 1 billion row reads/month
- เพียงพอสำหรับ hobby projects

**Backup:**
- Turso มี automatic backup ทุก 24 ชั่วโมง
- สามารถ restore ได้จาก dashboard

**Migrations:**
- ทุกครั้งที่แก้ schema ต้องรัน `npx prisma db push` ใหม่
- หรือใช้ `npx prisma migrate dev` สำหรับ development

**Alternative: PlanetScale (MySQL):**
- ถ้าอยากใช้ MySQL แทน SQLite
- ต้องแก้ `schema.prisma` → `provider = "mysql"`
- ต้องแก้ `@default(autoincrement())` → `@default(autoincrement())`
- ต้องแก้ `DateTime` → `DateTime @db.DateTime`

---

## 🎉 Phase 2 เสร็จสมบูรณ์!

เมื่อทำ step นี้เสร็จ Phase 2 ทั้งหมดเสร็จแล้ว:

| Step | หัวข้อ | Status |
|------|--------|--------|
| 2.1 | Vercel Setup | ✅ |
| 2.2 | Custom Domain | ✅ |
| 2.3 | Production Database | ✅ |

**โปรเจคพร้อม production แล้ว!** 🚀

บอก Kiro ว่า "Phase 2 เสร็จแล้ว"
