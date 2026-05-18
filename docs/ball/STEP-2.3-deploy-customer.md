# STEP-2.3 — Deploy Customer App

**เปิดไฟล์:** ไม่มี (ใช้ Vercel dashboard)  
**เวลาประมาณ:** 10 นาที

---

## 🎯 เป้าหมาย

Deploy customer app ไป Vercel เพื่อให้ลูกค้าสามารถเข้าใช้งานได้

---

## 📝 ขั้นตอน

### 1. เชื่อมต่อ GitHub กับ Vercel

ไปที่ https://vercel.com/dashboard แล้ว:

1. คลิก **Add New...** → **Project**
2. คลิก **Import Git Repository**
3. ค้นหา repository `game-rental` ที่เพิ่งสร้าง
4. คลิก **Import**

---

### 2. ตั้งค่า Project

ใน Vercel import dialog:

**Project Name:** `game-rental-customer` (หรือชื่ออื่นตามใจชอบ)

**Framework Preset:** Next.js (ควรตรวจสอบอัตโนมัติ)

**Root Directory:** `apps/customer` (สำคัญ!)

**Environment Variables:** ตรวจสอบว่า `DATABASE_URL` และ `JWT_SECRET` ปรากฏแล้ว

---

### 3. Deploy

คลิก **Deploy** แล้ว รอให้ build เสร็จ (ประมาณ 2-3 นาที)

---

### 4. ตรวจสอบ

เมื่อ deploy เสร็จ:

1. Vercel จะให้ URL เช่น `https://game-rental-customer.vercel.app`
2. คลิก URL เพื่อเปิด customer app
3. ตรวจสอบว่า:
   - ✅ หน้า home โหลดได้
   - ✅ ไม่มี error ใน console
   - ✅ API call ไปยัง `/api/accounts` ทำงานได้

**ถ้า error:** ไปที่ **Deployments** → **Logs** เพื่อดู error message

---

## 🔗 URL ของ Customer App

บันทึก URL นี้ไว้ (จะใช้ในขั้นตอนถัดไป):

```
https://game-rental-customer.vercel.app
```

---

## ✅ เสร็จแล้ว

Customer app ทำงานบน Vercel แล้ว

**ต่อไป:** ไปที่ **STEP-2.4** เพื่อ deploy admin app
