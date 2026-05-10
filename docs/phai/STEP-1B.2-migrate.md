# Step 1B.2 — รัน `prisma migrate dev`

**ทำโดย:** ไผ่  
**เวลาประมาณ:** 5 นาที

---

## ทำอะไรใน step นี้?

รัน Prisma migrate เพื่อสร้าง SQLite database จาก schema ที่เขียนใน step 1B.1 และ generate Prisma Client

---

## คำสั่ง

รันที่ `packages/shared`:

```bash
cd packages/shared
npx prisma migrate dev --name init
```

**ผลที่ควรเห็น:**
```
Environment variables loaded from .env
Prisma schema loaded from prisma/schema.prisma
Datasource "db": SQLite database "dev.db" at "file:./prisma/dev.db"

SQLite database dev.db created at file:./prisma/dev.db

Applying migration `20250101000000_init`

The following migration(s) have been applied:

migrations/
  └─ 20250101000000_init/
    └─ migration.sql

✔ Generated Prisma Client (v5.x.x)
```

ไฟล์ `prisma/dev.db` จะถูกสร้างขึ้น — นี่คือ database จริง

---

## ถ้าเจอ error

**`Environment variable not found: DATABASE_URL`**  
→ ยังไม่ได้สร้าง `.env` ที่ root โปรเจค ให้รัน:
```bash
cd C:\...\project-csc350
cp .env.example .env
```

**`Error: P1012 - Prisma schema validation`**  
→ schema.prisma มี syntax ผิด ตรวจสอบว่าเขียนครบทุก model และ `@relation` ถูกต้อง

---

## หลัง migrate เสร็จ — seed ข้อมูลเริ่มต้น

ต้องใส่ข้อมูล RentalPrice และ Setting เริ่มต้นก่อน ไม่งั้น API จะคืน array ว่าง

รันใน Prisma Studio:

```bash
npx prisma studio
```

เปิด browser ไปที่ `http://localhost:5555` แล้วเพิ่มข้อมูลใน:

**RentalPrice** — เพิ่ม 3 rows:
| rentalType | price | durationDays | isActive |
|------------|-------|--------------|----------|
| ps5_own | 150 | 7 | true |
| ps5_shop | 120 | 7 | true |
| ps4 | 80 | 7 | true |

**Setting** — เพิ่ม 3 rows:
| settingKey | settingValue | dataType |
|------------|--------------|----------|
| line_url | (ว่างไว้ก่อน) | string |
| facebook_url | (ว่างไว้ก่อน) | string |
| contact_url | (ว่างไว้ก่อน) | string |

**AdminUser** — เพิ่ม 1 row (admin คนแรก):
| username | passwordHash | role | isActive |
|----------|--------------|------|----------|
| admin | (ดูด้านล่าง) | super_admin | true |

สร้าง bcrypt hash สำหรับ password ด้วยคำสั่งนี้ใน terminal:
```bash
node -e "const b=require('bcryptjs');b.hash('admin1234',10).then(h=>console.log(h))"
```
คัดลอก hash ที่ได้ไปใส่ใน `passwordHash`

---

## เมื่อทำเสร็จแล้ว

```bash
git add packages/shared/prisma/
git commit -m "phai: step 1B.2 migrate done"
git push
```

แล้วไปต่อ → **Step 1B.3 — login/page.tsx** (coming soon จาก Kiro)
