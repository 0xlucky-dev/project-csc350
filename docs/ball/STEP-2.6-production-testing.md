# STEP-2.6 — Production Testing

**เปิดไฟล์:** ไม่มี (ใช้ browser)  
**เวลาประมาณ:** 15 นาที

---

## 🎯 เป้าหมาย

ทดสอบว่า production ทำงานได้ถูกต้อง

---

## 📝 ขั้นตอน

### 1. ทดสอบ Customer App

เปิด browser ไปที่ customer app URL:

```
https://game-rental-customer.vercel.app
```

ตรวจสอบ:
- ✅ หน้า home โหลดได้
- ✅ ไม่มี error ใน console (F12 → Console)
- ✅ ข้อมูลไอดีและเกมแสดงได้
- ✅ สามารถเลือกไอดีและดูรายละเอียดได้

**ถ้า error:** ไปที่ Vercel dashboard → Deployments → Logs เพื่อดู error message

---

### 2. ทดสอบ Admin App

เปิด browser ไปที่ admin app URL:

```
https://game-rental-admin.vercel.app
```

ตรวจสอบ:
- ✅ หน้า login โหลดได้
- ✅ ไม่มี error ใน console

---

### 3. Login ไป Admin

ใส่ credentials:
- **Username:** `admin`
- **Password:** `admin1234`

ตรวจสอบ:
- ✅ Login สำเร็จ
- ✅ Redirect ไปยัง dashboard
- ✅ ไม่มี error ใน console

---

### 4. ทดสอบ Admin Features

ใน admin dashboard ตรวจสอบ:

**Accounts Page:**
- ✅ ไปที่ **Accounts** ได้
- ✅ ข้อมูลไอดีแสดงได้
- ✅ สามารถเพิ่ม/แก้ไข/ลบไอดีได้

**Games Page:**
- ✅ ไปที่ **Games** ได้
- ✅ ข้อมูลเกมแสดงได้
- ✅ สามารถค้นหาเกมได้

**Prices Page:**
- ✅ ไปที่ **Prices** ได้
- ✅ ข้อมูลราคาแสดงได้
- ✅ สามารถแก้ไขราคาได้

**Settings Page:**
- ✅ ไปที่ **Settings** ได้
- ✅ ข้อมูล settings แสดงได้

---

### 5. ทดสอบ API Connection

ใน browser console (F12 → Console) รัน:

```javascript
// ทดสอบ customer API
fetch('/api/accounts')
  .then(r => r.json())
  .then(d => console.log('Accounts:', d))

// ทดสอบ admin API (ต้อง login ก่อน)
fetch('/api/admin/accounts')
  .then(r => r.json())
  .then(d => console.log('Admin Accounts:', d))
```

ตรวจสอบ:
- ✅ API response ได้ข้อมูล
- ✅ ไม่มี CORS error
- ✅ ไม่มี 401/403 error (ถ้า login แล้ว)

---

### 6. ทดสอบ JWT Token

ใน browser console รัน:

```javascript
// ดู JWT token ใน localStorage
console.log(localStorage.getItem('token'))
```

ตรวจสอบ:
- ✅ Token มีค่า (ไม่ใช่ null)
- ✅ Token เป็น JWT format (3 parts คั่นด้วย `.`)

---

## ✅ เสร็จแล้ว

Production ทำงานได้ถูกต้อง!

---

## 🎉 สรุป Phase 2

เมื่อเสร็จ Phase 2:
- ✅ Code อยู่บน GitHub
- ✅ Customer app ทำงานบน Vercel
- ✅ Admin app ทำงานบน Vercel
- ✅ Environment variables ตั้งค่าแล้ว
- ✅ ทั้ง 2 apps เชื่อมกันได้ผ่าน API
- ✅ JWT authentication ทำงานได้

**โปรเจค game-rental เสร็จสิ้น!** 🚀
