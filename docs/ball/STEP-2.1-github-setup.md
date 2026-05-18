# STEP-2.1 — GitHub Setup

**เปิดไฟล์:** ไม่มี (ใช้ terminal)  
**เวลาประมาณ:** 10 นาที

---

## 🎯 เป้าหมาย

สร้าง GitHub repository และ push code ขึ้นไป เพื่อให้ Vercel สามารถ deploy ได้

---

## 📝 ขั้นตอน

### 1. สร้าง GitHub Repository

ไปที่ https://github.com/new แล้ว:
- **Repository name:** `game-rental` (หรือชื่ออื่นตามใจชอบ)
- **Description:** Game Rental System (optional)
- **Visibility:** Public (ถ้าต้องการให้ Vercel deploy ได้ง่าย)
- **Initialize:** ไม่ต้องเลือก (เราจะ push จาก local)

คลิก **Create repository**

---

### 2. Initialize Git และ Push Code

เปิด terminal ที่ root folder ของโปรเจค แล้วรัน:

```bash
# ตั้งค่า git config (ถ้ายังไม่เคยตั้ง)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# เพิ่ม remote repository
git remote add origin https://github.com/YOUR_USERNAME/game-rental.git

# Push code ขึ้น GitHub
git branch -M main
git push -u origin main
```

**หมายเหตุ:** แทน `YOUR_USERNAME` ด้วย GitHub username ของคุณ

---

### 3. ตรวจสอบ

ไปที่ https://github.com/YOUR_USERNAME/game-rental แล้วตรวจสอบว่า:
- ✅ Code ขึ้นไปแล้ว
- ✅ ไฟล์ `.env` ไม่ได้ขึ้นไป (ต้องอยู่ใน `.gitignore`)
- ✅ `data.db` ขึ้นไปแล้ว (database file)

---

## ✅ เสร็จแล้ว

ตอนนี้ code อยู่บน GitHub แล้ว พร้อมสำหรับ deploy ไป Vercel

**ต่อไป:** ไปที่ **STEP-2.2** เพื่อตั้งค่า environment variables
