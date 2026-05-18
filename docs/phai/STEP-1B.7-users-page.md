# Step 1B.7 — เขียน `apps/admin/src/app/dashboard/users/page.tsx`

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/users/page.tsx`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 35–40 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าจัดการ admin users

**Features:**
- **super_admin** — เห็นรายการ users ทั้งหมด, เพิ่ม/แก้ไข/ลบ user ได้
- **user ทั่วไป** — เห็นแค่ฟอร์มเปลี่ยน password ตัวเอง
- อ่าน role จาก JWT cookie (decode เอง ไม่ต้องเรียก API)
- Table แสดง username, role, วันที่สร้าง
- Modal สำหรับ Add, Edit, Delete

---

## เปิดไฟล์ที่ต้องแก้

**สร้างโฟลเดอร์ก่อน (ถ้ายังไม่มี):**
```bash
mkdir -p apps/admin/src/app/dashboard/users
```

**จากนั้นสร้างไฟล์:**
```
apps/admin/src/app/dashboard/users/page.tsx
```

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Comment header + imports

**คัดลอกโค้ดนี้ลงไฟล์:**

```tsx
// apps/admin/src/app/dashboard/users/page.tsx
// หน้าจัดการ admin users — super_admin จัดการได้ทุก user, user ทั่วไปเปลี่ยน password ตัวเองได้

'use client'

import { useEffect, useState } from 'react'
```

**อธิบาย:**

`'use client'` — ต้องมีเพราะใช้ useState, useEffect

---

### ส่วนที่ 2 — Types

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
// ── Types ────────────────────────────────────────────────────────────────────

// AdminUser — ข้อมูล user ที่ได้จาก API
interface AdminUser {
  id: number
  username: string
  role: 'super_admin' | 'user'
  created_at: string  // ISO string
}

// Me — ข้อมูล user ปัจจุบัน (decode จาก JWT)
interface Me {
  sub: number       // user id
  username: string
  role: 'super_admin' | 'user'
}
```

**อธิบาย:**

`AdminUser` — ข้อมูล user ที่ได้จาก GET /api/admin/users

`Me` — ข้อมูล user ปัจจุบัน decode จาก JWT cookie (ไม่ต้องเรียก API)

---

### ส่วนที่ 3 — Main component + state

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
// ── Main Page ─────────────────────────────────────────────────────────────────

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // modal state
  const [showAdd, setShowAdd] = useState(false)
  const [showEdit, setShowEdit] = useState<AdminUser | null>(null)
  const [showDelete, setShowDelete] = useState<AdminUser | null>(null)

  // form state — ใช้ร่วมกันทั้ง add และ edit
  const [formUsername, setFormUsername] = useState('')
  const [formPassword, setFormPassword] = useState('')
  const [formRole, setFormRole] = useState<'super_admin' | 'user'>('user')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
```

**อธิบาย:**

`me` — ข้อมูล user ปัจจุบัน ใช้เช็ค role และ id

`showEdit` — เก็บ user ที่กำลังแก้ไข (null = ไม่ได้แก้ไข)

`formUsername/formPassword/formRole` — ใช้ร่วมกันทั้ง add และ edit modal

---

### ส่วนที่ 4 — Decode JWT + fetchUsers

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
  // decode JWT จาก cookie เพื่อรู้ role ของ user ปัจจุบัน
  useEffect(() => {
    const cookie = document.cookie.split(';').find(c => c.trim().startsWith('admin_token='))
    if (cookie) {
      try {
        const token = cookie.split('=')[1]
        const payload = JSON.parse(atob(token.split('.')[1]))  // decode base64 payload
        setMe({ sub: payload.sub, username: payload.username, role: payload.role })
      } catch {}  // ถ้า decode ไม่ได้ ปล่อยให้ me เป็น null
    }
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/users')
    if (res.ok) {
      const data = await res.json()
      setUsers(data.data)
    } else {
      setError('ไม่มีสิทธิ์เข้าถึง')
    }
    setLoading(false)
  }

  // fetch users เฉพาะ super_admin เท่านั้น
  useEffect(() => {
    if (me?.role === 'super_admin') fetchUsers()
    else setLoading(false)
  }, [me])
```

**อธิบาย:**

`atob(token.split('.')[1])` — decode base64 ส่วน payload ของ JWT

`token.split('.')[1]` — JWT มี 3 ส่วนคั่นด้วย `.` ส่วนที่ 2 คือ payload

`if (me?.role === 'super_admin')` — fetch users เฉพาะ super_admin เท่านั้น

---

### ส่วนที่ 5 — Open modal helpers

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
  // openEdit — เปิด modal แก้ไข พร้อม reset form
  const openEdit = (user: AdminUser) => {
    setShowEdit(user)
    setFormPassword('')
    setFormRole(user.role)
    setFormError('')
  }

  // openAdd — เปิด modal เพิ่ม พร้อม reset form
  const openAdd = () => {
    setShowAdd(true)
    setFormUsername('')
    setFormPassword('')
    setFormRole('user')
    setFormError('')
  }
```

**อธิบาย:**

`openEdit` — reset form ก่อนเปิด modal (ไม่งั้นจะเห็นข้อมูลเก่าจาก modal ก่อนหน้า)

`setFormRole(user.role)` — ตั้งค่า role เป็นของ user ที่กำลังแก้ไข

---

### ส่วนที่ 6 — handleAdd

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
  const handleAdd = async () => {
    if (!formUsername || !formPassword) {
      setFormError('กรุณากรอกข้อมูลให้ครบ')
      return
    }
    setSaving(true)
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: formUsername, password: formPassword, role: formRole }),
    })
    const data = await res.json()
    setSaving(false)
    if (!res.ok) { setFormError(data.error ?? 'เกิดข้อผิดพลาด'); return }
    setShowAdd(false)
    fetchUsers()  // refresh list
  }
```

**อธิบาย:**

validate ก่อน fetch — ถ้าไม่มี username หรือ password แสดง error ทันที

`data.error` — API คืน error message ใน field `error`

---

### ส่วนที่ 7 — handleEdit

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```tsx
  const handleEdit = async () => {
    if (!formPassword && me?.role !== 'super_admin') {
      setFormError('กรุณากรอก password ใหม่')
      return
    }
    setSaving(true)
    const body: any = {}
    if (formPassword) body.password = formPassword          // ส่งเฉพาะถ้ามีค่า
    if (me?.role === 'super_admin') body.role = formRole    // super_admin เปลี่ยน role ได้

    const res = await fetch(`/api/admin/users/${showEdit!.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    setSaving(false)
    if (!res.ok) { setFormError(data.error ?? 'เกิดข้อผิดพลาด'); return }
    setShowEdit(null)
    if (me?.role === 'super_admin') fetchUsers()  // refresh เฉพาะ super_admin
  }
```

**อธิบาย:**

`body` เป็น object ว่าง แล้วค่อยเพิ่ม field ที่ต้องการ — ไม่ส่ง field ที่ไม่ได้เปลี่ยน

`if (formPassword) body.password` — ส่ง password เฉพาะถ้ากรอกมา (เว้นว่าง = ไม่เปลี่ยน)

---

### ส่วนที่ 8 — handleDelete

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 7:**

```tsx
  const handleDelete = async () => {
    setSaving(true)
    await fetch(`/api/admin/users/${showDelete!.id}`, { method: 'DELETE' })
    setSaving(false)
    setShowDelete(null)
    fetchUsers()  // refresh list
  }
```

**อธิบาย:**

ไม่ต้อง check error เพราะ super_admin ลบได้เสมอ (middleware จัดการแล้ว)

---

### ส่วนที่ 9 — JSX สำหรับ user ทั่วไป (ไม่ใช่ super_admin)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 8:**

```tsx
  // user ทั่วไป — แสดงแค่ฟอร์มเปลี่ยน password ตัวเอง
  if (me && me.role !== 'super_admin') {
    return (
      <div className="p-6 max-w-md">
        <h1 className="text-xl font-bold text-text-primary mb-6">เปลี่ยนรหัสผ่าน</h1>
        <div className="bg-card-bg border border-border rounded-xl p-6 space-y-4">
          <p className="text-text-secondary text-sm">
            บัญชี: <span className="text-text-primary font-medium">{me.username}</span>
          </p>
          <div>
            <label className="block text-sm text-text-secondary mb-1">รหัสผ่านใหม่</label>
            <input
              type="password"
              value={formPassword}
              onChange={e => setFormPassword(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-accent-blue"
              placeholder="กรอกรหัสผ่านใหม่"
            />
          </div>
          {formError && <p className="text-red-400 text-sm">{formError}</p>}
          <button
            onClick={async () => {
              if (!formPassword) { setFormError('กรุณากรอกรหัสผ่านใหม่'); return }
              setSaving(true)
              const res = await fetch(`/api/admin/users/${me.sub}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: formPassword }),
              })
              setSaving(false)
              if (res.ok) { setFormPassword(''); setFormError(''); alert('เปลี่ยนรหัสผ่านสำเร็จ') }
              else setFormError('เกิดข้อผิดพลาด')
            }}
            disabled={saving}
            className="w-full bg-accent-blue hover:bg-blue-600 text-white rounded-lg py-2 font-medium transition-colors disabled:opacity-50"
          >
            {saving ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </div>
    )
  }
```

**อธิบาย:**

`me.role !== 'super_admin'` — ถ้าไม่ใช่ super_admin แสดง view นี้แทน

`me.sub` — id ของ user ปัจจุบัน (จาก JWT payload)

`alert(...)` — แสดง popup สำเร็จ (ง่ายกว่า toast)

---

### ส่วนที่ 10 — JSX หลัก (super_admin view)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 9:**

```tsx
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">จัดการผู้ใช้</h1>
        <button
          onClick={openAdd}
          className="bg-accent-blue hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + เพิ่มผู้ใช้
        </button>
      </div>

      {/* Loading / Error / Table */}
      {loading ? (
        <p className="text-text-secondary">กำลังโหลด...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="text-left px-4 py-3">Username</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">สร้างเมื่อ</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="border-b border-border last:border-0 hover:bg-background/50">
                  <td className="px-4 py-3 text-text-primary font-medium">
                    {user.username}
                    {user.id === me?.sub && (
                      <span className="ml-2 text-xs text-accent-blue">(คุณ)</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      user.role === 'super_admin'
                        ? 'bg-purple-500/20 text-purple-400'
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {user.role === 'super_admin' ? 'Super Admin' : 'User'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {new Date(user.created_at).toLocaleDateString('th-TH')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => openEdit(user)}
                        className="text-accent-blue hover:underline text-xs"
                      >
                        แก้ไข
                      </button>
                      {user.id !== me?.sub && (
                        <button
                          onClick={() => setShowDelete(user)}
                          className="text-red-400 hover:underline text-xs"
                        >
                          ลบ
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
```

**อธิบาย:**

`user.id === me?.sub` — แสดง "(คุณ)" ถ้าเป็น user ปัจจุบัน

`last:border-0` — ลบ border ของ row สุดท้าย

`hover:bg-background/50` — เปลี่ยนสีพื้นหลังตอน hover (โปร่งแสง 50%)

`user.id !== me?.sub` — ซ่อนปุ่มลบสำหรับ user ตัวเอง (ลบตัวเองไม่ได้)

---

### ส่วนที่ 11 — Modals (Add, Edit, Delete)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 10:**

```tsx
      {/* Modal: Add User */}
      {showAdd && (
        <Modal title="เพิ่มผู้ใช้ใหม่" onClose={() => setShowAdd(false)}>
          <div className="space-y-3">
            <Field label="Username">
              <input type="text" value={formUsername} onChange={e => setFormUsername(e.target.value)}
                className={inputCls} placeholder="กรอก username" />
            </Field>
            <Field label="Password">
              <input type="password" value={formPassword} onChange={e => setFormPassword(e.target.value)}
                className={inputCls} placeholder="กรอก password" />
            </Field>
            <Field label="Role">
              <select value={formRole} onChange={e => setFormRole(e.target.value as any)} className={inputCls}>
                <option value="user">User</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </Field>
            {formError && <p className="text-red-400 text-sm">{formError}</p>}
            <button onClick={handleAdd} disabled={saving} className={btnCls}>
              {saving ? 'กำลังบันทึก...' : 'เพิ่มผู้ใช้'}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal: Edit User */}
      {showEdit && (
        <Modal title={`แก้ไข: ${showEdit.username}`} onClose={() => setShowEdit(null)}>
          <div className="space-y-3">
            <Field label="Password ใหม่ (เว้นว่างถ้าไม่เปลี่ยน)">
              <input type="password" value={formPassword} onChange={e => setFormPassword(e.target.value)}
                className={inputCls} placeholder="กรอก password ใหม่" />
            </Field>
            <Field label="Role">
              <select value={formRole} onChange={e => setFormRole(e.target.value as any)} className={inputCls}>
                <option value="user">User</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </Field>
            {formError && <p className="text-red-400 text-sm">{formError}</p>}
            <button onClick={handleEdit} disabled={saving} className={btnCls}>
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal: Delete Confirm */}
      {showDelete && (
        <Modal title="ยืนยันการลบ" onClose={() => setShowDelete(null)}>
          <p className="text-text-secondary mb-4">
            ต้องการลบ <span className="text-text-primary font-medium">{showDelete.username}</span> ใช่ไหม?
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowDelete(null)}
              className="flex-1 border border-border rounded-lg py-2 text-text-secondary hover:bg-card-bg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleDelete}
              disabled={saving}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-lg py-2 font-medium transition-colors disabled:opacity-50"
            >
              {saving ? 'กำลังลบ...' : 'ลบ'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
```

**อธิบาย:**

**Add Modal:** มี 3 fields — username, password, role

**Edit Modal:** มีแค่ password (เปลี่ยนได้) และ role — ไม่มี username (เปลี่ยนไม่ได้)

**Delete Modal:** แค่ confirm ไม่มี form

---

### ส่วนที่ 12 — Helper constants + components

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 11:**

```tsx
// ── Shared styles ─────────────────────────────────────────────────────────────

// inputCls — class สำหรับ input/select ทุกตัวใน modal
const inputCls = 'w-full bg-background border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-accent-blue'

// btnCls — class สำหรับปุ่ม submit ใน modal
const btnCls = 'w-full bg-accent-blue hover:bg-blue-600 text-white rounded-lg py-2 font-medium transition-colors disabled:opacity-50'

// ── Helper components ─────────────────────────────────────────────────────────

// Field — wrapper สำหรับ label + input
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm text-text-secondary mb-1">{label}</label>
      {children}
    </div>
  )
}

// Modal — dialog overlay ใช้ร่วมกันทุก modal
function Modal({ title, onClose, children }: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-secondary-bg border border-border rounded-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-text-primary">{title}</h2>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}
```

**อธิบาย:**

`inputCls` และ `btnCls` — เก็บ class ที่ใช้ซ้ำหลายที่ไว้ใน constant

`Field` — component ย่อยสำหรับ label + input ไม่ต้องเขียน div ซ้ำ

`Modal` — component ย่อยสำหรับ overlay + dialog ใช้ร่วมกันทุก modal

`✕` — ปุ่มปิด modal (HTML entity)

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API routes `/api/admin/users` (GET, POST, PUT, DELETE) (รอ Ball ทำ Phase 0)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. เมื่อ Ball ทำ API routes เสร็จแล้ว:
   - รัน `npm run dev` แล้วเปิด http://localhost:7001/dashboard/users
   - Login ด้วย super_admin → ควรเห็นรายการ users ทั้งหมด
   - Login ด้วย user ทั่วไป → ควรเห็นแค่ฟอร์มเปลี่ยน password

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.7 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.8 — Prices Management Page**
