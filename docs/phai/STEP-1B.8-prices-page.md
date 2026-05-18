# Step 1B.8 — เขียน `apps/admin/src/app/dashboard/prices/page.tsx`

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/prices/page.tsx`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 30–35 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าจัดการราคาเช่า

**Features:**
- แสดง 3 cards (PS5 ตัวเอง, PS5 ร้าน, PS4)
- แต่ละ card มีปุ่ม "แก้ไข" → เปิด inline form
- แก้ไขได้: ราคา, จำนวนวัน, คำอธิบาย, เปิด/ปิดใช้งาน
- Toggle switch สำหรับ is_active
- ไม่มี Add/Delete (ราคามีแค่ 3 ประเภทตายตัว)

---

## เปิดไฟล์ที่ต้องแก้

**สร้างโฟลเดอร์ก่อน (ถ้ายังไม่มี):**
```bash
mkdir -p apps/admin/src/app/dashboard/prices
```

**จากนั้นสร้างไฟล์:**
```
apps/admin/src/app/dashboard/prices/page.tsx
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Comment header + imports

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/dashboard/prices/page.tsx
// หน้าจัดการราคาเช่า — inline edit cards (ไม่มี add/delete)

'use client'

import { useState, useEffect } from 'react'
```

---

### ส่วนที่ 2 — Types + Constants

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
// ── Types ────────────────────────────────────────────────────────────────────

// PriceRow — ข้อมูลราคาเช่า 1 ประเภทที่ได้จาก API
interface PriceRow {
  id: number
  rental_type: 'ps5_own' | 'ps5_shop' | 'ps4'
  price: number
  duration_days: number
  description: string | null
  is_active: boolean
}

// EditState — state ของ form แก้ไขราคา (ใช้ string เพื่อ bind กับ input)
interface EditState {
  price: string
  duration_days: string
  description: string
  is_active: boolean
}

// ── Constants ─────────────────────────────────────────────────────────────────

// ชื่อแสดงของแต่ละประเภทการเช่า
const RENTAL_TYPE_LABELS: Record<string, string> = {
  ps5_own: 'PS5 (เครื่องตัวเอง)',
  ps5_shop: 'PS5 (เครื่องร้าน)',
  ps4: 'PS4',
}
```

**อธิบาย:**

`PriceRow` — ตรงกับ `RentalPrice` ใน shared แต่ใช้ snake_case ตาม API response

`EditState` — ใช้ string ทั้งหมดเพราะ input type="number" คืน string

`RENTAL_TYPE_LABELS` — map rental_type → ชื่อแสดงภาษาไทย

---

### ส่วนที่ 3 — Cookie helpers

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
// ── Cookie helper ─────────────────────────────────────────────────────────────

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? match[2] : null
}

function authHeaders(): HeadersInit {
  const token = getCookie('admin_token')
  return token
    ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    : { 'Content-Type': 'application/json' }
}
```

---

### ส่วนที่ 4 — PriceCard component (state + handlers)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
// ── Price Card ────────────────────────────────────────────────────────────────

interface PriceCardProps {
  row: PriceRow
  onSaved: () => void  // callback refresh หลัง save
}

function PriceCard({ row, onSaved }: PriceCardProps) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<EditState>({
    price: String(row.price),
    duration_days: String(row.duration_days),
    description: row.description ?? '',
    is_active: row.is_active,
  })
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // set — update field + clear error
  function set(field: keyof EditState, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => { const n = { ...e }; delete n[field]; return n })
    setSaveError(null)
  }

  // handleCancel — reset form กลับเป็นค่าเดิม
  function handleCancel() {
    setForm({
      price: String(row.price),
      duration_days: String(row.duration_days),
      description: row.description ?? '',
      is_active: row.is_active,
    })
    setErrors({})
    setSaveError(null)
    setEditing(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    setSaveError(null)

    const payload = {
      price: Number(form.price),
      duration_days: Number(form.duration_days),
      description: form.description || undefined,  // ส่ง undefined ถ้าว่าง
      is_active: form.is_active,
    }

    try {
      const res = await fetch(`/api/admin/prices/${row.id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      })
      const json = await res.json()

      if (!res.ok) {
        if (json?.error?.fields) setErrors(json.error.fields)
        else setSaveError(json?.error?.message ?? 'เกิดข้อผิดพลาด')
        setSaving(false)
        return
      }

      setEditing(false)
      onSaved()  // refresh prices
    } catch {
      setSaveError('เกิดข้อผิดพลาด กรุณาลองใหม่')
      setSaving(false)
    }
  }
```

**อธิบาย:**

`editing` — toggle ระหว่าง view mode และ edit mode

`handleCancel` — reset form กลับเป็นค่าเดิมจาก `row` (ไม่ใช่ค่าที่กรอกไป)

`Number(form.price)` — แปลง string กลับเป็น number ก่อนส่ง API

---

### ส่วนที่ 5 — PriceCard JSX (header + edit form)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
  return (
    <div className="bg-card-bg border border-border rounded-xl p-5">
      {/* Header — ชื่อประเภท + badge สถานะ + ปุ่มแก้ไข */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-bold text-text-primary">
            {RENTAL_TYPE_LABELS[row.rental_type] ?? row.rental_type}
          </h2>
          <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
            row.is_active
              ? 'bg-green-900/60 text-green-300'
              : 'bg-gray-800 text-gray-400'
          }`}>
            {row.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
          </span>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border text-accent-blue hover:bg-secondary-bg transition-colors"
          >
            แก้ไข
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          {/* ราคา */}
          <div>
            <label className="block text-xs text-text-secondary mb-1">ราคา (บาท) *</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              className="w-full bg-secondary-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              required
            />
            {errors.price && <p className="text-red-400 text-xs mt-1">{errors.price[0]}</p>}
          </div>

          {/* จำนวนวัน */}
          <div>
            <label className="block text-xs text-text-secondary mb-1">จำนวนวัน *</label>
            <input
              type="number"
              min="1"
              step="1"
              className="w-full bg-secondary-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
              value={form.duration_days}
              onChange={(e) => set('duration_days', e.target.value)}
              required
            />
            {errors.duration_days && <p className="text-red-400 text-xs mt-1">{errors.duration_days[0]}</p>}
          </div>

          {/* คำอธิบาย */}
          <div>
            <label className="block text-xs text-text-secondary mb-1">คำอธิบาย</label>
            <textarea
              rows={2}
              className="w-full bg-secondary-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue resize-none"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>

          {/* Toggle is_active */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => set('is_active', !form.is_active)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                form.is_active ? 'bg-accent-blue' : 'bg-gray-600'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                form.is_active ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
            <span className="text-sm text-text-secondary">
              {form.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
            </span>
          </div>

          {saveError && <p className="text-red-400 text-xs">{saveError}</p>}

          <div className="flex gap-2 justify-end mt-1">
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:bg-secondary-bg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-blue text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
```

**อธิบาย:**

`{!editing && <button>แก้ไข</button>}` — ซ่อนปุ่มแก้ไขตอนกำลัง edit

`min="0.01"` — ราคาต้องมากกว่า 0

`min="1" step="1"` — จำนวนวันต้องเป็นจำนวนเต็มที่มากกว่า 0

**Toggle switch:**
- `h-6 w-11` — ขนาด toggle (24x44px)
- `translate-x-6` — เลื่อนลูกกลมไปขวาตอน active
- `translate-x-1` — เลื่อนลูกกลมไปซ้ายตอน inactive

---

### ส่วนที่ 6 — PriceCard JSX (view mode)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
      ) : (
        // view mode — แสดงข้อมูลแบบ read-only
        <div className="flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">ราคา</span>
            <span className="text-text-primary font-semibold">฿{row.price.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">จำนวนวัน</span>
            <span className="text-text-primary">{row.duration_days} วัน</span>
          </div>
          {row.description && (
            <div className="flex justify-between gap-4">
              <span className="text-text-secondary shrink-0">คำอธิบาย</span>
              <span className="text-text-primary text-right">{row.description}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
```

**อธิบาย:**

`toLocaleString()` — แสดงตัวเลขแบบมี comma เช่น `1,500`

`shrink-0` — ป้องกัน label "คำอธิบาย" ถูกบีบเมื่อ description ยาว

`{row.description && ...}` — แสดงเฉพาะถ้ามี description

---

### ส่วนที่ 7 — Main page component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```tsx
// ── Main Page ─────────────────────────────────────────────────────────────────

export default function PricesPage() {
  const [prices, setPrices] = useState<PriceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchPrices() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/prices', { headers: authHeaders() })
      if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ')
      const json = await res.json()
      setPrices(json.data ?? [])
    } catch (err: any) {
      setError(err.message ?? 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPrices() }, [])

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-text-primary">จัดการราคาเช่า</h1>
        <p className="text-sm text-text-secondary mt-1">ตั้งค่าราคาและรายละเอียดสำหรับแต่ละประเภทการเช่า</p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-900/40 border border-red-700 text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchPrices} className="ml-4 underline text-xs">ลองใหม่</button>
        </div>
      )}

      {/* Cards */}
      {loading ? (
        <div className="text-center text-text-secondary py-12">กำลังโหลด...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prices.map((row) => (
            <PriceCard key={row.id} row={row} onSaved={fetchPrices} />
          ))}
        </div>
      )}
    </div>
  )
}
```

**อธิบาย:**

`grid-cols-1 md:grid-cols-2 lg:grid-cols-3` — responsive: 1 col (mobile) → 3 cols (desktop)

`PriceCard key={row.id}` — แต่ละ card จัดการ state ของตัวเองแยกกัน

`onSaved={fetchPrices}` — refresh prices ทั้งหมดหลัง save สำเร็จ

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API routes `/api/admin/prices` (GET) และ `/api/admin/prices/[id]` (PUT) (รอ Ball ทำ Phase 0)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. เมื่อ Ball ทำ API routes เสร็จแล้ว:
   - รัน `npm run dev` แล้วเปิด http://localhost:7001/dashboard/prices
   - ควรเห็น 3 cards (PS5 ตัวเอง, PS5 ร้าน, PS4)
   - กดปุ่ม "แก้ไข" → form เปิด inline
   - ทดสอบ toggle is_active
   - กด "บันทึก" → card กลับเป็น view mode

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.8 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.9 — Settings Management Page**
