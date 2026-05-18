# STEP-2.5 — Custom Domain (Optional)

**เปิดไฟล์:** ไม่มี (ใช้ Vercel dashboard + domain registrar)  
**เวลาประมาณ:** 15 นาที

---

## 🎯 เป้าหมาย

ตั้งค่า custom domain สำหรับ customer และ admin app (ถ้ามี domain)

---

## 📝 ขั้นตอน

### 1. เตรียม Domain

ต้องมี domain ที่ลงทะเบียนแล้ว เช่น:
- `game-rental.com` (customer)
- `admin.game-rental.com` (admin)

ถ้ายังไม่มี domain ให้ข้ามขั้นตอนนี้ไป (ใช้ Vercel URL ได้)

---

### 2. ตั้งค่า Customer Domain

ไปที่ Vercel dashboard:

1. เลือก project `game-rental-customer`
2. ไปที่ **Settings** → **Domains**
3. ใส่ domain เช่น `game-rental.com`
4. คลิก **Add**

Vercel จะให้ DNS records ที่ต้องเพิ่มเข้าไป

---

### 3. ตั้งค่า DNS Records

ไปที่ domain registrar (เช่น Namecheap, GoDaddy, etc.):

1. ค้นหา DNS settings
2. เพิ่ม records ที่ Vercel ให้มา (ปกติจะเป็น CNAME หรือ A record)
3. รอให้ DNS propagate (ประมาณ 24 ชั่วโมง แต่มักเร็วกว่า)

---

### 4. ตั้งค่า Admin Domain

ทำซ้ำขั้นตอน 2-3 สำหรับ admin app:

1. เลือก project `game-rental-admin`
2. ไปที่ **Settings** → **Domains**
3. ใส่ domain เช่น `admin.game-rental.com`
4. เพิ่ม DNS records

---

### 5. ตรวจสอบ

เมื่อ DNS propagate เสร็จ:

- ✅ `https://game-rental.com` ชี้ไปยัง customer app
- ✅ `https://admin.game-rental.com` ชี้ไปยัง admin app

---

## 📝 หมายเหตุ

- ถ้าไม่มี custom domain ให้ใช้ Vercel URL ได้เลย
- ถ้า DNS ไม่ทำงาน ให้ตรวจสอบ DNS records ใน Vercel dashboard

---

## ✅ เสร็จแล้ว

Custom domain ตั้งค่าเรียบร้อยแล้ว (ถ้ามี)

**ต่อไป:** ไปที่ **STEP-2.6** เพื่อทดสอบ production
