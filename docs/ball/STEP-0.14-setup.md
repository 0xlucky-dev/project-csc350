# Step 0.14 — สร้าง .env + npm install + prisma generate

**ทำโดย:** บอล  
**เวลาประมาณ:** 10 นาที

---

## ทำอะไรใน step นี้?

step นี้ทำ 3 อย่าง:
1. สร้างไฟล์ `.env` ที่ root
2. รัน `npm install` ติดตั้ง dependencies ทั้งหมด
3. รัน `prisma generate` เพื่อสร้าง Prisma Client

**หมายเหตุ:** step นี้ต้องรอให้ไผ่เขียน `schema.prisma` ครบก่อน (step 1B.1) ถึงจะรัน `prisma generate` ได้สมบูรณ์ แต่รัน `npm install` ได้เลยตอนนี้

---

## ส่วนที่ 1 — สร้างไฟล์ `.env`

สร้างไฟล์ `.env` ที่ **root โปรเจค** (`C:\Users\Lucky\Desktop\350\.env`)

```env
# Database — SQLite ไฟล์อยู่ใน packages/shared/prisma/
DATABASE_URL="file:./prisma/dev.db"

# JWT secret — เปลี่ยนเป็น random string ยาวๆ ตอน production
JWT_SECRET="game-rental-dev-secret-change-in-production"
```

**อธิบาย:**

`DATABASE_URL="file:./prisma/dev.db"` — บอก Prisma ว่า database อยู่ที่ไหน path นี้ relative จาก `packages/shared/` เพราะ Prisma อ่าน .env จาก root แล้ว resolve path จาก schema.prisma

`JWT_SECRET` — ต้องตรงกับที่ `apps/admin/src/lib/jwt.ts` ใช้ ตอน dev ใช้ค่าอะไรก็ได้

---

## ส่วนที่ 2 — npm install

รันที่ **root โปรเจค**:

```bash
cd C:\Users\Lucky\Desktop\350
npm install
```

รอจนเสร็จ จะเห็น `node_modules` สร้างขึ้นใน root, apps/admin, apps/customer, packages/shared

---

## ส่วนที่ 3 — prisma generate

**ต้องรอไผ่เขียน schema.prisma ก่อน** ถ้าไผ่ยังไม่เสร็จ ข้ามไปก่อนได้

เมื่อไผ่เขียน schema เสร็จแล้ว รันที่ `packages/shared`:

```bash
cd C:\Users\Lucky\Desktop\350\packages\shared
npx prisma generate
```

**ผลที่ควรเห็น:**
```
✔ Generated Prisma Client (v5.x.x) to ./node_modules/@prisma/client
```

หลังจากนี้ error `.map()` ทั้งหมดใน API routes จะหายไปเอง

---

## ตรวจสอบว่าถูกต้อง

หลัง `prisma generate` เสร็จ รัน tsc ตรวจทั้ง 2 apps:

```bash
cd C:\Users\Lucky\Desktop\350\apps\admin
npx tsc --noEmit

cd C:\Users\Lucky\Desktop\350\apps\customer
npx tsc --noEmit
```

ถ้าไม่มี error ใหม่ = ผ่าน

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.14 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.15 — เขียน TEACH_BALL.md**
