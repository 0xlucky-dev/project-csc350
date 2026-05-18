# STEP 1B.2 — Database พร้อมใช้งาน

## ทำอะไรใน step นี้?

**ไม่ต้องทำอะไร!** Database พร้อมใช้งานแล้ว

## มีอะไรใน database?

1. ✅ Admin user: `admin` / `admin123`
2. ✅ Rental prices: PS5 Own (150฿), PS5 Shop (100฿), PS4 (80฿)
3. ✅ Settings: contact_url, line_url, facebook_url
4. ✅ Games: นำเข้าจาก `csc350/game-store-catalog` (ถ้ามี)

## ไฟล์ database อยู่ที่ไหน?

```
packages/shared/prisma/data.db
```

## ถ้าต้องการ re-seed database

รันคำสั่งนี้:

```bash
cd packages/shared
npx prisma db push --force-reset
npx prisma db seed
```

**คำเตือน:** จะลบข้อมูลทั้งหมดแล้วสร้างใหม่!

## ดู database ด้วย Prisma Studio

```bash
cd packages/shared
npx prisma studio
```

จะเปิด browser ที่ http://localhost:5555 แสดง UI สำหรับดูและแก้ไขข้อมูล

## เมื่อตรวจสอบเสร็จ

บอก Kiro ว่า "step 1B.2 เสร็จแล้ว" → ไป STEP-1B.3
