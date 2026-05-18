# STEP-2.4 — Deploy Admin App

**เปิดไฟล์:** ไม่มี (ใช้ Vercel dashboard)  
**เวลาประมาณ:** 10 นาที

---

## 🎯 เป้าหมาย

Deploy admin app ไป Vercel เพื่อให้ admin สามารถจัดการข้อมูลได้

---

## 📝 ขั้นตอน

### 1. สร้าง Project ใหม่

ไปที่ https://vercel.com/dashboard แล้ว:

1. คลิก **Add New...** → **Project**
2. คลิก **Import Git Repository**
3. ค้นหา repository `game-rental` อีกครั้ง
4. คลิก **Import**

---

### 2. ตั้งค่า Project

ใน Vercel import dialog:

**Project Name:** `game-rental-admin` (ต้องต่างจาก customer)

**Framework Preset:** Next.js

**Root Directory:** `apps/admin` (สำคัญ!)

**Environment Variables:** ตรวจสอบว่า `DATABASE_URL` และ `JWT_SECRET` ปรากฏแล้ว

---

### 3. Deploy

คลิก **Deploy** แล้ว รอให้ build เสร็จ (ประมาณ 2-3 นาที)

---

### 4. ตรวจสอบ

เมื่อ deploy เสร็จ:

1. Vercel จะให้ URL เช่น `https://game-rental-admin.vercel.app`
2. คลิก URL เพื่อเปิด admin app
3. ตรวจสอบว่า:
   - ✅ หน้า login โหลดได้
   - ✅ ไม่มี error ใน console
   - ✅ สามารถ login ด้วย username `admin` password `admin1234` ได้

**ถ้า error:** ไปที่ **Deployments** → **Logs** เพื่อดู error message

---

## 🔗 URL ของ Admin App

บันทึก URL นี้ไว้:

```
https://game-rental-admin.vercel.app
```

---

## ✅ เสร็จแล้ว

Admin app ทำงานบน Vercel แล้ว

**ต่อไป:** ไปที่ **STEP-2.5** เพื่อตั้งค่า custom domain (optional)
