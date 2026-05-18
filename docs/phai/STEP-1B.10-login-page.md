# Step 1B.10 — เขียน `apps/admin/src/app/login/page.tsx`

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/login/page.tsx`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 15–20 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้า Login สำหรับ admin

**Features:**
- Form กรอก username + password
- POST ไป `/api/admin/auth/login`
- เมื่อ login สำเร็จ → เก็บ JWT token ใน cookie แล้ว redirect ไป `/dashboard`
- แสดง error ถ้า username/password ผิด
- Loading state ตอนกำลัง submit

---

## เปิดไฟล์ที่ต้องแก้

**สร้างโฟลเดอร์ก่อน (ถ้ายังไม่มี):**
```bash
mkdir -p apps/admin/src/app/login
```

**จากนั้นสร้างไฟล์:**
```
apps/admin/src/app/login/page.tsx
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Comment header + imports

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/login/page.tsx
// หน้า login — form กรอก username/password แล้ว redirect ไป /dashboard

'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
```

**อธิบาย:**

`useRouter` — ใช้ redirect ไป /dashboard หลัง login สำเร็จ

`FormEvent` — type ของ event จาก form submit

---

### ส่วนที่ 2 — Main component + state

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
```

**อธิบาย:**

`error` — ข้อความ error ที่แสดงใต้ form (null = ไม่มี error)

`loading` — true ตอนกำลัง fetch (ปิดปุ่ม submit)

---

### ส่วนที่ 3 — handleSubmit

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
        return
      }

      // เก็บ token ใน cookie อายุ 24 ชม.
      document.cookie = `admin_token=${data.token}; path=/; max-age=86400; SameSite=Lax`

      router.push('/dashboard')
    } catch {
      setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
    } finally {
      setLoading(false)
    }
  }
```

**อธิบาย:**

`!res.ok || !data.success` — check ทั้ง HTTP status และ response body

`max-age=86400` — cookie อายุ 86400 วินาที = 24 ชั่วโมง

`SameSite=Lax` — ป้องกัน CSRF attack เบื้องต้น

`router.push('/dashboard')` — redirect ไป dashboard หลัง login สำเร็จ

---

### ส่วนที่ 4 — JSX

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="bg-card-bg border border-border rounded-lg p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-text-primary mb-6 text-center">
          Ninja Shop Admin
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Username */}
          <div className="flex flex-col gap-1">
            <label htmlFor="username" className="text-sm text-text-secondary">
              ชื่อผู้ใช้
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-background border border-border rounded px-3 py-2 text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-blue"
              placeholder="username"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-sm text-text-secondary">
              รหัสผ่าน
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-background border border-border rounded px-3 py-2 text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-blue"
              placeholder="••••••••"
            />
          </div>

          {/* Error message */}
          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 bg-accent-blue text-background font-semibold py-2 px-4 rounded hover:opacity-90 transition-opacity disabled:opacity-50 min-h-[44px]"
          >
            {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
          </button>
        </form>
      </div>
    </main>
  )
}
```

**อธิบาย:**

`htmlFor="username"` + `id="username"` — เชื่อม label กับ input (accessibility)

`autoComplete="username"` — browser autofill ทำงานได้

`autoComplete="current-password"` — browser password manager ทำงานได้

`text-background` — สีตัวอักษรปุ่มเป็นสีพื้นหลัง (contrast กับ accent-blue)

`min-h-[44px]` — ขนาดขั้นต่ำสำหรับ touch target (accessibility)

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API route `/api/admin/auth/login` (รอ Ball ทำ Phase 0)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. เมื่อ Ball ทำ API routes เสร็จแล้ว:
   - รัน `npm run dev` แล้วเปิด http://localhost:7001/login
   - ทดสอบ login ด้วย `admin` / `admin123` → ควร redirect ไป /dashboard
   - ทดสอบ login ด้วย password ผิด → ควรเห็น error message
   - ตรวจสอบว่ามี cookie `admin_token` ใน browser DevTools

---

## 🎉 Phase 1B เสร็จสมบูรณ์!

เมื่อทำ step นี้เสร็จ Phase 1B ทั้งหมดเสร็จแล้ว:

| Step | ไฟล์ | Status |
|------|------|--------|
| 1B.1 | schema.prisma | ✅ |
| 1B.2 | seed + data.db | ✅ |
| 1B.3 | dashboard/layout.tsx | ✅ |
| 1B.4 | dashboard/page.tsx | ✅ |
| 1B.5 | dashboard/accounts/page.tsx | ✅ |
| 1B.6 | dashboard/games/page.tsx | ✅ |
| 1B.7 | dashboard/users/page.tsx | ✅ |
| 1B.8 | dashboard/prices/page.tsx | ✅ |
| 1B.9 | dashboard/settings/page.tsx | ✅ |
| 1B.10 | login/page.tsx | ✅ |

บอก Kiro ว่า "Phase 1B เสร็จแล้ว"
