# Step 2.2 — ตั้งค่า Custom Domain (Optional)

**ทำโดย:** บอล  
**เวลาประมาณ:** 15 นาที

---

## ทำอะไรใน step นี้?

เปลี่ยน URL จาก:
- `https://game-rental-shop-customer.vercel.app` → `https://shop.yourdomain.com`
- `https://game-rental-shop-admin.vercel.app` → `https://admin.yourdomain.com`

**หมายเหตุ:** Step นี้เป็น optional — ถ้าไม่มี domain ก็ใช้ URL ของ Vercel ได้เลย

---

## Prerequisites

ต้องมี domain ของตัวเอง เช่น:
- ซื้อจาก Namecheap, GoDaddy, Cloudflare
- หรือใช้ free domain จาก Freenom (แต่ไม่แนะนำสำหรับ production)

---

## ส่วนที่ 1 — เพิ่ม domain ใน Vercel (Customer App)

**1. เปิด project settings:**
- ไปที่ Vercel Dashboard
- เลือก project `game-rental-shop-customer`
- คลิก "Settings" → "Domains"

**2. เพิ่ม domain:**
- คลิก "Add"
- พิมพ์ `shop.yourdomain.com` (เปลี่ยน yourdomain.com เป็น domain จริง)
- คลิก "Add"

**3. ตั้งค่า DNS:**

Vercel จะบอกว่าต้องเพิ่ม DNS record แบบไหน มี 2 แบบ:

**แบบที่ 1 — CNAME (แนะนำ):**
```
Type: CNAME
Name: shop
Value: cname.vercel-dns.com
```

**แบบที่ 2 — A Record:**
```
Type: A
Name: shop
Value: 76.76.21.21
```

**4. เพิ่ม DNS record ที่ domain provider:**
- ไปที่ dashboard ของ domain provider (Namecheap, GoDaddy, etc.)
- เพิ่ม DNS record ตามที่ Vercel บอก
- บันทึก

**5. รอ DNS propagate:**
- ใช้เวลา 5 นาที – 24 ชั่วโมง (ปกติ 10–30 นาที)
- เช็คสถานะที่ Vercel → Domains → จะเห็น "Valid Configuration" เมื่อเสร็จ

---

## ส่วนที่ 2 — เพิ่ม domain ใน Vercel (Admin App)

ทำเหมือนส่วนที่ 1 แต่เปลี่ยน:
- Project: `game-rental-shop-admin`
- Domain: `admin.yourdomain.com`
- DNS record name: `admin`

---

## ส่วนที่ 3 — ตั้งค่า SSL (Automatic)

Vercel จะสร้าง SSL certificate ให้อัตโนมัติ:
- ใช้ Let's Encrypt
- Auto-renew ทุก 90 วัน
- ไม่ต้องทำอะไรเพิ่ม

เมื่อ DNS propagate เสร็จ Vercel จะแสดง:
- ✅ Valid Configuration
- 🔒 SSL Certificate: Active

---

## ส่วนที่ 4 — ตรวจสอบว่าถูกต้อง

**Customer App:**
1. เปิด `https://shop.yourdomain.com`
2. ควรเห็นหน้า home
3. เช็คว่ามี 🔒 (HTTPS) ใน address bar

**Admin App:**
1. เปิด `https://admin.yourdomain.com/login`
2. Login ด้วย `admin` / `admin123`
3. เช็คว่ามี 🔒 (HTTPS) ใน address bar

**ถ้ายังไม่ได้:**
- รอ DNS propagate อีกสักครู่
- เช็ค DNS record ว่าตั้งถูกต้อง: https://dnschecker.org

---

## หมายเหตุ

**Subdomain vs Root Domain:**
- แนะนำใช้ subdomain (`shop.yourdomain.com`) มากกว่า root domain (`yourdomain.com`)
- เพราะ root domain ต้องใช้ A record ซึ่งไม่ support Vercel's edge network ได้ดี

**Redirect:**
- Vercel จะ redirect `http://` → `https://` อัตโนมัติ
- Vercel จะ redirect `www.shop.yourdomain.com` → `shop.yourdomain.com` อัตโนมัติ (ถ้าตั้งค่า)

**Multiple Domains:**
- สามารถเพิ่มหลาย domains ต่อ 1 project ได้
- เช่น `shop.yourdomain.com` + `shop.yourdomain.co.th`

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 2.2 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 2.3 — Production Database (Optional)**
