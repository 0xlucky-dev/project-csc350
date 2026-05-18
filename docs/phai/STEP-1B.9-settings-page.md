# Step 1B.9 — เขียน `apps/admin/src/app/dashboard/settings/page.tsx`

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/settings/page.tsx`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 25–30 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าตั้งค่าระบบ

**Features:**
- แสดงรายการ settings ทั้งหมดในรูปแบบ list
- แต่ละ setting มีปุ่ม "แก้ไข" → เปิด inline form
- แก้ไขได้: ค่า setting (text input เดียว)
- ส่งค่าว่าง = ล้างค่า (ส่ง null ไป API)
- ไม่มี Add/Delete (settings มีตายตัวจาก seed)

---

## เปิดไฟล์ที่ต้องแก้

**สร้างโฟลเดอร์ก่อน (ถ้ายังไม่มี):**
```bash
mkdir -p apps/admin/src/app/dashboard/settings
```

**จากนั้นสร้างไฟล์:**
```
apps/admin/src/app/dashboard/settings/page.tsx
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Comment header + imports

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/dashboard/settings/page.tsx
// หน้าตั้งค่าระบบ — inline edit list (ไม่มี add/delete)

'use client'

import { useState, useEffect } from 'react'
```

---

### ส่วนที่ 2 — Types + Cookie helpers

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
// ── Types ────────────────────────────────────────────────────────────────────

// SettingRow — ข้อมูล setting 1 รายการที่ได้จาก API
interface SettingRow {
  id: number
  setting_key: string
  setting_value: string | null
  description: string | null
  data_type: 'string' | 'number' | 'boolean' | 'json'
}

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

**อธิบาย:**

`SettingRow` — ข้อมูล setting 1 รายการ (key, value, description, data_type)

`setting_value: string | null` — ค่าเป็น null ถ้ายังไม่ได้ตั้งค่า

---

### ส่วนที่ 3 — SettingItem component (state + handlers)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
// ── Setting Row Component ─────────────────────────────────────────────────────

interface SettingRowProps {
  setting: SettingRow
  onSaved: () => void
}

function SettingItem({ setting, onSaved }: SettingRowProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(setting.setting_value ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // handleCancel — reset กลับค่าเดิม
  function handleCancel() {
    setValue(setting.setting_value ?? '')
    setError(null)
    setEditing(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const res = await fetch(`/api/admin/settings/${setting.setting_key}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ value: value || null }),  // ว่าง = null
      })
      const json = await res.json()

      if (!res.ok) {
        // เอา error message จาก fields.value ก่อน ถ้าไม่มีค่อยเอาจาก message
        const msg =
          json?.error?.fields?.value?.[0] ??
          json?.error?.message ??
          'เกิดข้อผิดพลาด'
        setError(msg)
        setSaving(false)
        return
      }

      setEditing(false)
      onSaved()  // refresh settings
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
      setSaving(false)
    }
  }
```

**อธิบาย:**

`value || null` — ถ้า value เป็น empty string ให้ส่ง null (ล้างค่า)

`json?.error?.fields?.value?.[0]` — เอา error ของ field "value" ก่อน (validation error)

---

### ส่วนที่ 4 — SettingItem JSX

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
  return (
    <div className="border-t border-border first:border-t-0">
      {editing ? (
        // edit mode
        <form onSubmit={handleSave} className="px-4 py-4 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-4 mb-1">
            <div>
              <p className="text-sm font-semibold text-text-primary">{setting.setting_key}</p>
              {setting.description && (
                <p className="text-xs text-text-secondary mt-0.5">{setting.description}</p>
              )}
            </div>
          </div>
          <input
            type="text"
            className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(null) }}
            placeholder="ว่างเปล่า = ล้างค่า"
          />
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:bg-card-bg transition-colors"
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
      ) : (
        // view mode
        <div className="px-4 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-text-primary">{setting.setting_key}</p>
            {setting.description && (
              <p className="text-xs text-text-secondary mt-0.5">{setting.description}</p>
            )}
            <p className="text-sm text-text-secondary mt-1 break-all">
              {setting.setting_value ? (
                <span className="text-text-primary">{setting.setting_value}</span>
              ) : (
                <span className="italic text-gray-500">ไม่ได้ตั้งค่า</span>
              )}
            </p>
          </div>
          <button
            onClick={() => setEditing(true)}
            className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border text-accent-blue hover:bg-card-bg transition-colors"
          >
            แก้ไข
          </button>
        </div>
      )}
    </div>
  )
}
```

**อธิบาย:**

`first:border-t-0` — ลบ border-top ของ item แรก (ไม่งั้นจะมี double border กับ container)

`break-all` — ตัดคำ URL ยาวๆ ให้ขึ้นบรรทัดใหม่

`min-w-0 flex-1` — ป้องกัน text overflow ใน flex container

`shrink-0` — ปุ่มแก้ไขไม่ถูกบีบ

`italic text-gray-500` — แสดง "ไม่ได้ตั้งค่า" แบบ italic สีเทา

---

### ส่วนที่ 5 — Main page component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
// ── Main Page ─────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchSettings() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/settings', { headers: authHeaders() })
      if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ')
      const json = await res.json()
      setSettings(json.data ?? [])
    } catch (err: any) {
      setError(err.message ?? 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSettings() }, [])

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-text-primary">ตั้งค่าระบบ</h1>
        <p className="text-sm text-text-secondary mt-1">จัดการการตั้งค่าต่างๆ ของระบบ เช่น ลิงก์ติดต่อ</p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-900/40 border border-red-700 text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchSettings} className="ml-4 underline text-xs">ลองใหม่</button>
        </div>
      )}

      {/* Settings List */}
      {loading ? (
        <div className="text-center text-text-secondary py-12">กำลังโหลด...</div>
      ) : settings.length === 0 ? (
        <div className="text-center text-text-secondary py-12">ไม่มีการตั้งค่า</div>
      ) : (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden">
          {settings.map((s) => (
            <SettingItem key={s.id} setting={s} onSaved={fetchSettings} />
          ))}
        </div>
      )}
    </div>
  )
}
```

**อธิบาย:**

`rounded-xl overflow-hidden` — container มีมุมโค้ง และ clip ขอบของ items ด้านใน

`settings.length === 0` — แสดง empty state ถ้าไม่มี settings (ไม่ควรเกิดถ้า seed ถูกต้อง)

`SettingItem key={s.id}` — แต่ละ item จัดการ state ของตัวเองแยกกัน

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API routes `/api/admin/settings` (GET) และ `/api/admin/settings/[key]` (PUT) (รอ Ball ทำ Phase 0)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. เมื่อ Ball ทำ API routes เสร็จแล้ว:
   - รัน `npm run dev` แล้วเปิด http://localhost:7001/dashboard/settings
   - ควรเห็น 3 settings (contact_url, line_url, facebook_url)
   - กดปุ่ม "แก้ไข" → input เปิด inline
   - ลองใส่ URL ผิดรูปแบบ → ควรเห็น error จาก validator
   - ลบค่าออกแล้วบันทึก → ควรแสดง "ไม่ได้ตั้งค่า"

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.9 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.10 — Login Page**
