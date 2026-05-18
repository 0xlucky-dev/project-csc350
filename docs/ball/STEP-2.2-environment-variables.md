# STEP-2.2 — Environment Variables

**เปิดไฟล์:** `.env` (local) + Vercel dashboard  
**เวลาประมาณ:** 5 นาที

---

## 🎯 เป้าหมาย

ตั้งค่า environment variables ใน Vercel เพื่อให้ production ทำงานได้ถูกต้อง

---

## 📝 ขั้นตอน

### 1. ตรวจสอบ Local `.env`

เปิดไฟล์ `.env` ที่ root folder:

```env
# Database — SQLite ไฟล์อยู่ใน packages/shared/prisma/
DATABASE_URL="file:./prisma/data.db"

# JWT secret — เปลี่ยนเป็น random string ยาวๆ ตอน production
JWT_SECRET="game-rental-dev-secret-change-in-production"
```

**สำคัญ:** ตรวจสอบว่า `JWT_SECRET` ไม่ใช่ค่า default (ต้องเปลี่ยนตอน production)

---

### 2. สร้าง JWT Secret ใหม่

ใช้ command นี้เพื่อสร้าง random string:

```bash
# macOS / Linux
openssl rand -base64 32

# Windows (PowerShell)
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

**ตัวอย่าง output:**
```
aB3xY9kL2mN5pQ8rS1tU4vW7xZ0cD3eF6gH9iJ2kL5mN8oP1qR4sT7uV0wX3yZ6
```

คัดลอกค่านี้ไว้ (จะใช้ในขั้นตอนถัดไป)

---

### 3. ตั้งค่า Environment Variables ใน Vercel

ไปที่ https://vercel.com/dashboard แล้ว:

1. คลิก project `game-rental` (ถ้ายังไม่มี ให้ไปที่ STEP-2.3 ก่อน)
2. ไปที่ **Settings** → **Environment Variables**
3. เพิ่ม 2 variables:

| Key | Value | Environments |
|-----|-------|--------------|
| `DATABASE_URL` | `file:./prisma/data.db` | Production, Preview, Development |
| `JWT_SECRET` | `<random string ที่สร้างไว้>` | Production, Preview, Development |

**หมายเหตุ:** ต้องเลือก **ทั้ง 3 environments** (Production, Preview, Development)

---

### 4. ตรวจสอบ

ใน Vercel dashboard ตรวจสอบว่า:
- ✅ `DATABASE_URL` ตั้งค่าแล้ว
- ✅ `JWT_SECRET` ตั้งค่าแล้ว
- ✅ ทั้ง 2 variables มี checkmark ที่ทั้ง 3 environments

---

## ✅ เสร็จแล้ว

Environment variables ตั้งค่าเรียบร้อยแล้ว

**ต่อไป:** ไปที่ **STEP-2.3** เพื่อ deploy customer app
