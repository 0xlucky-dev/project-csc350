# Step 1B.6a — Games Management (Part 1: Components)

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/games/page.tsx`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 25–30 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าจัดการเกม (Part 1) — Types, Helpers, และ Components ย่อย

**Part 1 นี้ประกอบด้วย:**
- Types สำหรับ Game และ Form
- Cookie helpers
- DeleteDialog component (ยืนยันการลบเกม)
- AddGameForm component (form เพิ่มเกมใหม่)

---

## เปิดไฟล์ที่ต้องแก้

**สร้างโฟลเดอร์ก่อน (ถ้ายังไม่มี):**
```bash
mkdir -p apps/admin/src/app/dashboard/games
```

**จากนั้นสร้างไฟล์:**
```
apps/admin/src/app/dashboard/games/page.tsx
```

**หมายเหตุ:** ไฟล์นี้จะแบ่งเป็น 2 parts (1B.6a, 1B.6b) เขียนต่อกันในไฟล์เดียวกัน

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Comment header + imports

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/dashboard/games/page.tsx
// หน้าจัดการเกม — CRUD + table view

'use client'

import { useState, useEffect } from 'react'
```

**อธิบาย:**

`'use client'` — ต้องมีเพราะใช้ useState, useEffect

---

### ส่วนที่ 2 — Types

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
// ── Types ────────────────────────────────────────────────────────────────────

// GameRow — ข้อมูลเกมที่ได้จาก API
interface GameRow {
  id: number
  title: string
  title_en: string | null
  image_url: string | null
  thumbnail_url: string | null
  playstation_url: string | null
  genre: string | null
}

// GameFormState — state ของ form เพิ่มเกม
interface GameFormState {
  title: string
  title_en: string
  image_url: string
  thumbnail_url: string
  playstation_url: string
  genre: string
}

const EMPTY_FORM: GameFormState = {
  title: '',
  title_en: '',
  image_url: '',
  thumbnail_url: '',
  playstation_url: '',
  genre: '',
}
```

**อธิบาย:**

`GameRow` — ข้อมูลเกม 1 ตัวที่ได้จาก API (ตรงกับ `Game` ใน shared แต่เพิ่ม field)

`GameFormState` — state ของ form (ใช้ string ทั้งหมดเพื่อง่ายต่อการ bind กับ input)

`EMPTY_FORM` — ค่าเริ่มต้นของ form

---

### ส่วนที่ 3 — Cookie helpers

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
// ── Cookie / auth helpers ─────────────────────────────────────────────────────

// getCookie — อ่าน cookie จาก document.cookie
function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? match[2] : null
}

// authHeaders — สร้าง headers พร้อม token
function authHeaders(): HeadersInit {
  const token = getCookie('admin_token')
  return token
    ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    : { 'Content-Type': 'application/json' }
}
```

**อธิบาย:**

เหมือนกับ Accounts page — ใช้ซ้ำได้

---

### ส่วนที่ 4 — DeleteDialog component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
// ── Delete Confirmation Dialog ────────────────────────────────────────────────

interface DeleteDialogProps {
  game: GameRow
  onClose: () => void
  onDeleted: () => void
}

function DeleteDialog({ game, onClose, onDeleted }: DeleteDialogProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/games/${game.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (!res.ok) {
        const json = await res.json()
        setError(json?.error?.message ?? 'เกิดข้อผิดพลาด')
        setDeleting(false)
        return
      }
      onDeleted()  // ปิด dialog + refresh data
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="bg-secondary-bg border border-border rounded-xl w-full max-w-sm p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-text-primary mb-2">ยืนยันการลบ</h2>
        <p className="text-text-secondary text-sm mb-4">
          ต้องการลบเกม{' '}
          <span className="text-text-primary font-semibold">{game.title}</span> ใช่หรือไม่?
          การลบจะลบเกมออกจากไอดีทั้งหมดด้วย
        </p>
        {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-text-secondary border border-border hover:bg-card-bg transition-colors"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {deleting ? 'กำลังลบ...' : 'ลบ'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

**อธิบาย:**

เหมือนกับ DeleteDialog ใน Accounts page แต่เปลี่ยนข้อความเป็น "ลบเกม"

`/api/admin/games/${game.id}` — API endpoint สำหรับลบเกม

---

### ส่วนที่ 5 — AddGameForm component (header + state)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
// ── Add Game Form ─────────────────────────────────────────────────────────────

interface AddGameFormProps {
  onSaved: () => void  // callback เมื่อเพิ่มเกมสำเร็จ
}

function AddGameForm({ onSaved }: AddGameFormProps) {
  const [form, setForm] = useState<GameFormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // set — helper สำหรับ update field + clear error
  function set(field: keyof GameFormState, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => { const n = { ...e }; delete n[field]; return n })
  }
```

**อธิบาย:**

`successMsg` — ข้อความแสดงเมื่อเพิ่มเกมสำเร็จ (แสดงชั่วคราว)

`set` — helper function สำหรับ update field และลบ error ของ field นั้นทันที

---

### ส่วนที่ 6 — AddGameForm submit handler

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    setSuccessMsg(null)

    const payload = {
      title: form.title.trim(),
      title_en: form.title_en.trim() || undefined,
      image_url: form.image_url.trim() || undefined,
      thumbnail_url: form.thumbnail_url.trim() || undefined,
      playstation_url: form.playstation_url.trim() || undefined,
      genre: form.genre.trim() || undefined,
    }

    try {
      const res = await fetch('/api/admin/games', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      })
      const json = await res.json()

      if (!res.ok) {
        if (json?.error?.fields) setErrors(json.error.fields)
        else setErrors({ _: [json?.error?.message ?? 'เกิดข้อผิดพลาด'] })
        setSaving(false)
        return
      }

      setForm(EMPTY_FORM)  // clear form
      setSuccessMsg('เพิ่มเกมสำเร็จ')
      onSaved()  // refresh game list
    } catch {
      setErrors({ _: ['เกิดข้อผิดพลาด กรุณาลองใหม่'] })
    } finally {
      setSaving(false)
    }
  }
```

**อธิบาย:**

`.trim()` — ตัดช่องว่างหน้า-หลัง

`|| undefined` — ถ้าเป็น empty string ให้เป็น undefined (ไม่ส่งไป API)

`setForm(EMPTY_FORM)` — clear form หลังเพิ่มสำเร็จ

---

### ส่วนที่ 7 — AddGameForm JSX

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```tsx
  return (
    <div className="bg-secondary-bg border border-border rounded-xl p-6">
      <h2 className="text-base font-bold text-text-primary mb-4">เพิ่มเกม</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {/* ชื่อเกม */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">ชื่อเกม *</label>
          <input
            className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            placeholder="เช่น Grand Theft Auto V"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            required
          />
          {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title[0]}</p>}
        </div>

        {/* แนวเกม */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">แนวเกม (Genre)</label>
          <input
            className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            placeholder="เช่น Action, RPG, Sports"
            value={form.genre}
            onChange={(e) => set('genre', e.target.value)}
          />
        </div>

        {/* URL รูปภาพ */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">URL รูปภาพ</label>
          <input
            className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            placeholder="https://..."
            value={form.image_url}
            onChange={(e) => set('image_url', e.target.value)}
          />
        </div>

        {/* Error + Success messages */}
        {errors._ && <p className="text-red-400 text-xs">{errors._[0]}</p>}
        {successMsg && <p className="text-green-400 text-xs">{successMsg}</p>}

        {/* Submit button */}
        <div className="flex justify-end mt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-accent-blue text-white hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saving ? 'กำลังบันทึก...' : 'เพิ่มเกม'}
          </button>
        </div>
      </form>
    </div>
  )
}
```

**อธิบาย:**

`required` — HTML5 validation (ต้องกรอกชื่อเกม)

`text-green-400` — ข้อความสำเร็จเป็นสีเขียว

`rounded-xl` — form มุมโค้งมากกว่า input (12px vs 8px)

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Part 1 นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี main component (จะเขียนใน Part 2)
- ยังไม่มี API routes `/api/admin/games` (รอ Ball ทำ Phase 0)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.6a เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.6b — Games Management (Part 2: Main Component)**
