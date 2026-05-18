# Step 2.1 — Deploy ขึ้น Vercel

**ทำโดย:** บอล  
**เวลาประมาณ:** 30 นาที

---

## ทำอะไรใน step นี้?

Deploy โปรเจคขึ้น Vercel พร้อม:
- Deploy ทั้ง 2 apps (customer + admin)
- ตั้งค่า environment variables
- ตั้งค่า build settings สำหรับ monorepo

---

## ส่วนที่ 1 — เตรียม GitHub repo

**1. สร้าง repo ใหม่บน GitHub:**
- ไปที่ https://github.com/new
- ตั้งชื่อ repo เช่น `game-rental-shop`
- เลือก Private หรือ Public ตามต้องการ
- **อย่า** initialize with README (เพราะเรามีโค้ดอยู่แล้ว)

**2. Push โค้ดขึ้น GitHub:**

```bash
cd C:\Users\Lucky\Desktop\350

# ถ้ายังไม่มี git init
git init
git add .
git commit -m "Initial commit"

# เชื่อม remote
git remote add origin https://github.com/YOUR_USERNAME/game-rental-shop.git
git branch -M main
git push -u origin main
```

**อธิบาย:**

`git branch -M main` — เปลี่ยนชื่อ branch เป็น main (Vercel ชอบ main มากกว่า master)

---

## ส่วนที่ 2 — สร้าง Vercel account + import project

**1. สร้าง account:**
- ไปที่ https://vercel.com/signup
- เลือก "Continue with GitHub"
- อนุญาต Vercel เข้าถึง GitHub repos

**2. Import project:**
- คลิก "Add New..." → "Project"
- เลือก repo `game-rental-shop`
- คลิก "Import"

---

## ส่วนที่ 3 — ตั้งค่า Customer App

**1. Configure Project:**
- **Framework Preset:** Next.js
- **Root Directory:** `apps/customer`
- **Build Command:** `cd ../.. && npm run build --filter=customer`
- **Output Directory:** `.next` (default)
- **Install Command:** `npm install`

**2. Environment Variables:**

คลิก "Environment Variables" แล้วเพิ่ม:

| Key | Value | Environment |
|-----|-------|-------------|
| `DATABASE_URL` | `file:../../packages/shared/prisma/data.db` | Production, Preview, Development |
| `JWT_SECRET` | `your-random-secret-here` | Production, Preview, Development |

**สำคัญ:** `JWT_SECRET` ต้องเปลี่ยนเป็น random string ยาวๆ ไม่ใช่ค่า dev

**วิธีสร้าง random secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**3. Deploy:**
- คลิก "Deploy"
- รอ 2–3 นาที
- เมื่อเสร็จจะได้ URL เช่น `https://game-rental-shop-customer.vercel.app`

---

## ส่วนที่ 4 — ตั้งค่า Admin App

**1. สร้าง project ใหม่:**
- กลับไปหน้า Dashboard
- คลิก "Add New..." → "Project"
- เลือก repo เดิม `game-rental-shop`
- คลิก "Import"

**2. Configure Project:**
- **Framework Preset:** Next.js
- **Root Directory:** `apps/admin`
- **Build Command:** `cd ../.. && npm run build --filter=admin`
- **Output Directory:** `.next` (default)
- **Install Command:** `npm install`

**3. Environment Variables:**

เหมือน customer app:

| Key | Value | Environment |
|-----|-------|-------------|
| `DATABASE_URL` | `file:../../packages/shared/prisma/data.db` | Production, Preview, Development |
| `JWT_SECRET` | `your-random-secret-here` | Production, Preview, Development |

**สำคัญ:** ใช้ `JWT_SECRET` ค่าเดียวกับ customer app

**4. Deploy:**
- คลิก "Deploy"
- รอ 2–3 นาที
- เมื่อเสร็จจะได้ URL เช่น `https://game-rental-shop-admin.vercel.app`

---

## ส่วนที่ 5 — ตรวจสอบว่า deploy สำเร็จ

**Customer App:**
1. เปิด `https://game-rental-shop-customer.vercel.app`
2. ควรเห็นหน้า home พร้อม games
3. ทดสอบค้นหา game
4. ทดสอบเปิดหน้า detail

**Admin App:**
1. เปิด `https://game-rental-shop-admin.vercel.app/login`
2. Login ด้วย `admin` / `admin123`
3. ควร redirect ไป `/dashboard`
4. ทดสอบเปิดหน้า Accounts, Games, Users, Prices, Settings

**ถ้ามี error:**
- เช็ค Vercel logs: Project → Deployments → คลิก deployment → "View Function Logs"
- เช็คว่า environment variables ตั้งถูกต้อง
- เช็คว่า build command ถูกต้อง

---

## หมายเหตุสำคัญ

**Database:**
- ตอนนี้ใช้ `data.db` ที่ commit ไปใน repo
- ทุกครั้งที่ deploy ใหม่ database จะ reset เป็นค่าเริ่มต้น
- ถ้าต้องการ production database จริงๆ ต้องทำ Step 2.3

**Monorepo:**
- Vercel ต้องรัน build command จาก root เพราะ shared package อยู่ที่ `packages/shared`
- `--filter=customer` หรือ `--filter=admin` บอก turbo ว่าจะ build app ไหน

**Auto Deploy:**
- ทุกครั้งที่ push ไป GitHub, Vercel จะ deploy ใหม่อัตโนมัติ
- Branch `main` → Production
- Branch อื่นๆ → Preview

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 2.1 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 2.2 — Custom Domain (Optional)**
