# Step 0.13 — สร้าง page.tsx โครงเปล่าทุกหน้า

**ทำโดย:** บอล  
**เวลาประมาณ:** 15 นาที

---

## ทำอะไรใน step นี้?

สร้างไฟล์ page.tsx โครงเปล่าทุกหน้า เพื่อให้ Next.js รู้จัก route ก่อน ตัสและไผ่จะมาเติม UI ทีหลัง

หน้าที่ต้องสร้าง:

**Customer app (`apps/customer/src/app/`):**
- `page.tsx` — หน้าแรก
- `detail/[game_id]/page.tsx` — หน้ารายละเอียดไอดี

**Admin app (`apps/admin/src/app/`):**
- `page.tsx` — redirect ไป /dashboard
- `login/page.tsx` — หน้า login
- `dashboard/layout.tsx` — layout ครอบทุกหน้า dashboard
- `dashboard/page.tsx` — หน้าหลัก dashboard
- `dashboard/accounts/page.tsx`
- `dashboard/games/page.tsx`
- `dashboard/prices/page.tsx`
- `dashboard/settings/page.tsx`
- `dashboard/users/page.tsx`

---

## Customer App

### `apps/customer/src/app/page.tsx`

```tsx
// หน้าแรก — ตัสจะมาเติม UI
export default function HomePage() {
  return <div>หน้าแรก (TODO)</div>
}
```

### `apps/customer/src/app/detail/[game_id]/page.tsx`

ต้องสร้างโฟลเดอร์ `detail/[game_id]/` ก่อน แล้วสร้างไฟล์ `page.tsx` ข้างใน

```tsx
// หน้ารายละเอียดไอดี — ตัสจะมาเติม UI (step 1A.17)
export default function AccountDetailPage({ params }: { params: { game_id: string } }) {
  return <div>รายละเอียดไอดี {params.game_id} (TODO)</div>
}
```

---

## Admin App

### `apps/admin/src/app/page.tsx`

หน้า root ของ admin redirect ไป /dashboard ทันที

```tsx
// redirect root → /dashboard
import { redirect } from 'next/navigation'

export default function RootPage() {
  redirect('/dashboard')
}
```

### `apps/admin/src/app/login/page.tsx`

ต้องสร้างโฟลเดอร์ `login/` ก่อน

```tsx
// หน้า login — ไผ่จะมาเติม UI
export default function LoginPage() {
  return <div>Login (TODO)</div>
}
```

### `apps/admin/src/app/dashboard/layout.tsx`

```tsx
// layout ครอบทุกหน้า dashboard — ไผ่จะมาเติม sidebar
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>
}
```

### `apps/admin/src/app/dashboard/page.tsx`

```tsx
// หน้าหลัก dashboard — ไผ่จะมาเติม UI
export default function DashboardPage() {
  return <div>Dashboard (TODO)</div>
}
```

### `apps/admin/src/app/dashboard/accounts/page.tsx`

ต้องสร้างโฟลเดอร์ `dashboard/accounts/` ก่อน

```tsx
// จัดการไอดี — ไผ่จะมาเติม UI
export default function AccountsPage() {
  return <div>Accounts (TODO)</div>
}
```

### `apps/admin/src/app/dashboard/games/page.tsx`

```tsx
// จัดการเกม — ไผ่จะมาเติม UI
export default function GamesPage() {
  return <div>Games (TODO)</div>
}
```

### `apps/admin/src/app/dashboard/prices/page.tsx`

```tsx
// จัดการราคา — ไผ่จะมาเติม UI
export default function PricesPage() {
  return <div>Prices (TODO)</div>
}
```

### `apps/admin/src/app/dashboard/settings/page.tsx`

```tsx
// จัดการ settings — ไผ่จะมาเติม UI
export default function SettingsPage() {
  return <div>Settings (TODO)</div>
}
```

### `apps/admin/src/app/dashboard/users/page.tsx`

```tsx
// จัดการ admin users — ไผ่จะมาเติม UI
export default function UsersPage() {
  return <div>Users (TODO)</div>
}
```

---

## ตรวจสอบว่าถูกต้อง

```bash
cd C:\Users\Lucky\Desktop\350\apps\admin
npx tsc --noEmit

cd C:\Users\Lucky\Desktop\350\apps\customer
npx tsc --noEmit
```

ไม่มี error ใหม่ = ผ่าน (error เดิมจาก Prisma ยังอยู่ได้)

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.13 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.14 — npm install + prisma generate**
