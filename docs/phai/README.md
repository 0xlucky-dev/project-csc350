# คู่มือไผ่ — Database Schema + Admin UI

สวัสดีไผ่ 👋

งานของไผ่คือ **Phase 1B** ทำ 2 ส่วนหลัก:
1. เขียน Prisma schema (database)
2. เขียน Admin UI pages

---

## Setup ก่อนเริ่ม

```bash
# 1. clone repo
git clone https://github.com/0xlucky-dev/project-csc350
cd project-csc350

# 2. copy .env
cp .env.example .env

# 3. ติดตั้ง dependencies
npm install
```

---

## ลำดับ steps ที่ต้องทำ

| Step | ไฟล์ | docs |
|------|------|------|
| 1B.1 | `packages/shared/prisma/schema.prisma` | [STEP-1B.1-schema.md](./STEP-1B.1-schema.md) |
| 1B.2 | รัน `prisma migrate dev` | [STEP-1B.2-migrate.md](./STEP-1B.2-migrate.md) |
| 1B.3 | `apps/admin/src/app/login/page.tsx` | (coming soon) |
| 1B.4 | `apps/admin/src/app/dashboard/layout.tsx` | (coming soon) |
| 1B.5–1B.10 | dashboard pages | (coming soon) |

ทำทีละ step ตามลำดับ ถ้าติดตรงไหนถามบอลได้เลย

---

## เมื่อทำเสร็จแต่ละ step

```bash
git add .
git commit -m "phai: step 1B.x done"
git push
```

บอลจะ pull มาต่อ
