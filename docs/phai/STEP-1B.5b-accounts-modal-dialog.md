# Step 1B.5b — Accounts Page (Part 2: Modal & Dialog)

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/accounts/page.tsx` (ต่อจาก Part 1)  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 45–50 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าจัดการไอดี (Part 2) — AccountModal และ DeleteDialog

**Part 2 นี้ประกอบด้วย:**
- AccountModal component (form เพิ่ม/แก้ไขไอดี)
- DeleteDialog component (ยืนยันการลบ)

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — AccountModal component (header + state)

**คัดลอกโค้ดนี้ต่อจาก StatusBadge (Part 1):**

```tsx
// ── Account Form Modal ────────────────────────────────────────────────────────

interface AccountModalProps {
  initial: AccountFormState | null  // null = add mode, มีค่า = edit mode
  onClose: () => void
  onSaved: () => void
  editId?: number                   // id ของ account ที่แก้ไข (ถ้าเป็น edit mode)
  nextAccountNumber?: number        // หมายเลขไอดีถัดไป (ถ้าเป็น add mode)
}

function AccountModal({ initial, onClose, onSaved, editId, nextAccountNumber }: AccountModalProps) {
  const [form, setForm] = useState<AccountFormState>(initial ?? EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)

  function handleGameSelect(game: Game) {
    if (!form.selectedGames.find(g => g.id === game.id)) {
      setForm(f => ({ ...f, selectedGames: [...f.selectedGames, game] }))
    }
  }

  function handleGameRemove(gameId: number) {
    setForm(f => ({ ...f, selectedGames: f.selectedGames.filter(g => g.id !== gameId) }))
  }
```

**อธิบาย:**

`initial ?? EMPTY_FORM` — ถ้า initial เป็น null ใช้ EMPTY_FORM (add mode)

`handleGameSelect` — เพิ่มเกมเข้า selectedGames ถ้ายังไม่มี

`handleGameRemove` — ลบเกมออกจาก selectedGames

---

### ส่วนที่ 2 — AccountModal submit handler

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrors({})

    // Helper function รวม date + time เป็น datetime string
    const combineDatetime = (date: string, time: string) => {
      if (!date) return null
      const t = time || '23:59:59'  // ถ้าไม่ใส่เวลา ใช้ 23:59:59
      return `${date} ${t}`
    }

    const payload = {
      account_number: editId ? undefined : String(nextAccountNumber),  // add mode เท่านั้น
      status: form.status,
      rented_until: combineDatetime(form.rented_until, form.rented_time),
      notes: form.notes || undefined,
      game_ids: form.selectedGames.map(g => g.id),
      price_ps5_own: form.price_ps5_own ? parseFloat(form.price_ps5_own) : null,
      price_ps5_shop: form.price_ps5_shop ? parseFloat(form.price_ps5_shop) : null,
      price_ps4: form.price_ps4 ? parseFloat(form.price_ps4) : null,
      status_ps5_own: form.status_ps5_own,
      status_ps5_shop: form.status_ps5_shop,
      status_ps4: form.status_ps4,
      rented_until_ps5_own: combineDatetime(form.rented_until_ps5_own, form.rented_time_ps5_own),
      rented_until_ps5_shop: combineDatetime(form.rented_until_ps5_shop, form.rented_time_ps5_shop),
      rented_until_ps4: combineDatetime(form.rented_until_ps4, form.rented_time_ps4),
    }

    const url = editId ? `/api/admin/accounts/${editId}` : '/api/admin/accounts'
    const method = editId ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(payload) })
      const json = await res.json()

      if (!res.ok) {
        if (json?.error?.fields) setErrors(json.error.fields)
        else setErrors({ _: [json?.error?.message ?? 'เกิดข้อผิดพลาด'] })
        setSaving(false)
        return
      }

      onSaved()  // ปิด modal + refresh data
    } catch {
      setErrors({ _: ['เกิดข้อผิดพลาด กรุณาลองใหม่'] })
      setSaving(false)
    }
  }
```

**อธิบาย:**

`combineDatetime` — รวม date + time เป็น "YYYY-MM-DD HH:MM:SS"

`parseFloat` — แปลง string เป็น number (ราคา)

`editId ? 'PUT' : 'POST'` — edit ใช้ PUT, add ใช้ POST

---

### ส่วนที่ 3 — AccountModal JSX (part 1 - header + price fields)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 overflow-y-auto py-8">
      <div className="bg-secondary-bg border border-border rounded-xl w-full max-w-2xl p-6 shadow-2xl my-auto">
        <h2 className="text-lg font-bold text-text-primary mb-4">
          {editId ? 'แก้ไขไอดี' : `เพิ่มไอดีใหม่ (No.${nextAccountNumber})`}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Price Fields */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm text-text-secondary mb-1">PS5 ไอดีตัวเอง (30 วัน)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
                value={form.price_ps5_own}
                onChange={(e) => setForm(f => ({ ...f, price_ps5_own: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">PS5 ไอดีร้าน (30 วัน)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
                value={form.price_ps5_shop}
                onChange={(e) => setForm(f => ({ ...f, price_ps5_shop: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">PS4 (30 วัน)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
                value={form.price_ps4}
                onChange={(e) => setForm(f => ({ ...f, price_ps4: e.target.value }))}
              />
            </div>
          </div>

          {/* Game Search */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">เพิ่มเกม</label>
            <GameSearch 
              onSelect={handleGameSelect} 
              selectedIds={form.selectedGames.map(g => g.id)} 
            />
          </div>

          {/* Selected Games Tags */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">เกมที่เลือก ({form.selectedGames.length})</label>
            <GameTags games={form.selectedGames} onRemove={handleGameRemove} />
          </div>

          {/* Game Collage Preview */}
          {form.selectedGames.length > 0 && (
            <div>
              <label className="block text-sm text-text-secondary mb-2">ตัวอย่างรูปไอดี</label>
              <div className="max-w-sm mx-auto">
                <GameCollage games={form.selectedGames} />
              </div>
            </div>
          )}
```

**อธิบาย:**

`overflow-y-auto py-8` — modal scroll ได้ถ้าเนื้อหายาวเกิน

`max-w-2xl` — ความกว้างสูงสุด 672px

`grid-cols-3` — 3 columns สำหรับราคา 3 แบบ

---

### ส่วนที่ 4 — AccountModal JSX (part 2 - rental status)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
          {/* Rental Status for each type */}
          <div className="border border-border rounded-lg p-3 space-y-3">
            <h3 className="text-sm font-semibold text-text-primary">สถานะการเช่า (แยกตามแบบ)</h3>
            
            {/* PS5 Own */}
            <div className="grid grid-cols-3 gap-2 items-end">
              <div className="col-span-3 text-xs text-accent-blue font-semibold">PS5 ไอดีตัวเอง</div>
              <select
                className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs"
                value={form.status_ps5_own}
                onChange={(e) => setForm(f => ({ ...f, status_ps5_own: e.target.value as 'available' | 'rented' }))}
              >
                <option value="available">ว่าง</option>
                <option value="rented">เช่าแล้ว</option>
              </select>
              {form.status_ps5_own === 'rented' && (
                <>
                  <input 
                    type="date" 
                    lang="th" 
                    className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs" 
                    style={{ colorScheme: 'dark' }}
                    value={form.rented_until_ps5_own} 
                    onChange={(e) => setForm(f => ({ ...f, rented_until_ps5_own: e.target.value }))} 
                  />
                  <input 
                    type="time" 
                    className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs [&::-webkit-calendar-picker-indicator]:dark:invert" 
                    style={{ colorScheme: 'dark' }}
                    value={form.rented_time_ps5_own} 
                    onChange={(e) => setForm(f => ({ ...f, rented_time_ps5_own: e.target.value }))} 
                  />
                </>
              )}
            </div>

            {/* PS5 Shop */}
            <div className="grid grid-cols-3 gap-2 items-end">
              <div className="col-span-3 text-xs text-accent-blue font-semibold">PS5 ไอดีร้าน</div>
              <select
                className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs"
                value={form.status_ps5_shop}
                onChange={(e) => setForm(f => ({ ...f, status_ps5_shop: e.target.value as 'available' | 'rented' }))}
              >
                <option value="available">ว่าง</option>
                <option value="rented">เช่าแล้ว</option>
              </select>
              {form.status_ps5_shop === 'rented' && (
                <>
                  <input 
                    type="date" 
                    lang="th" 
                    className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs" 
                    style={{ colorScheme: 'dark' }}
                    value={form.rented_until_ps5_shop} 
                    onChange={(e) => setForm(f => ({ ...f, rented_until_ps5_shop: e.target.value }))} 
                  />
                  <input 
                    type="time" 
                    className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs [&::-webkit-calendar-picker-indicator]:dark:invert" 
                    style={{ colorScheme: 'dark' }}
                    value={form.rented_time_ps5_shop} 
                    onChange={(e) => setForm(f => ({ ...f, rented_time_ps5_shop: e.target.value }))} 
                  />
                </>
              )}
            </div>

            {/* PS4 */}
            <div className="grid grid-cols-3 gap-2 items-end">
              <div className="col-span-3 text-xs text-accent-blue font-semibold">PS4</div>
              <select
                className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs"
                value={form.status_ps4}
                onChange={(e) => setForm(f => ({ ...f, status_ps4: e.target.value as 'available' | 'rented' }))}
              >
                <option value="available">ว่าง</option>
                <option value="rented">เช่าแล้ว</option>
              </select>
              {form.status_ps4 === 'rented' && (
                <>
                  <input 
                    type="date" 
                    lang="th" 
                    className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs" 
                    style={{ colorScheme: 'dark' }}
                    value={form.rented_until_ps4} 
                    onChange={(e) => setForm(f => ({ ...f, rented_until_ps4: e.target.value }))} 
                  />
                  <input 
                    type="time" 
                    className="w-full bg-card-bg border border-border rounded px-2 py-1 text-xs [&::-webkit-calendar-picker-indicator]:dark:invert" 
                    style={{ colorScheme: 'dark' }}
                    value={form.rented_time_ps4} 
                    onChange={(e) => setForm(f => ({ ...f, rented_time_ps4: e.target.value }))} 
                  />
                </>
              )}
            </div>
          </div>
```

**อธิบาย:**

`col-span-3` — header ครอบ 3 columns

`items-end` — จัด items ให้ชิดด้านล่าง (select, date, time อยู่แนวเดียวกัน)

`style={{ colorScheme: 'dark' }}` — ทำให้ date/time picker เป็น dark mode

`[&::-webkit-calendar-picker-indicator]:dark:invert` — invert สีไอคอน calendar ใน dark mode

---

### ส่วนที่ 5 — AccountModal JSX (part 3 - notes + buttons)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
          {/* notes */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">หมายเหตุ</label>
            <textarea
              rows={2}
              className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue resize-none"
              value={form.notes}
              onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          {errors._ && <p className="text-red-400 text-xs">{errors._[0]}</p>}

          <div className="flex gap-2 justify-end mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-text-secondary border border-border hover:bg-card-bg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent-blue text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
```

**อธิบาย:**

`resize-none` — ปิดการ resize textarea

`errors._` — error ทั่วไป (ไม่เฉพาะ field)

`disabled:opacity-50` — ลดความโปร่งใสตอน disabled

---

### ส่วนที่ 6 — DeleteDialog component

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
// ── Delete Confirmation Dialog ────────────────────────────────────────────────

interface DeleteDialogProps {
  account: AccountRow
  onClose: () => void
  onDeleted: () => void
}

function DeleteDialog({ account, onClose, onDeleted }: DeleteDialogProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/accounts/${account.id}`, {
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
          ต้องการลบไอดี <span className="text-text-primary font-semibold">No.{account.account_number}</span> ใช่หรือไม่?
          การลบจะลบข้อมูลเกมที่เชื่อมโยงทั้งหมดด้วย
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

`max-w-sm` — dialog เล็กกว่า modal (384px)

`bg-red-600` — ปุ่มลบใช้สีแดง

`hover:bg-red-700` — สีแดงเข้มขึ้นตอน hover

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Part 2 นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี main component (จะเขียนใน Part 3)
- ยังไม่มี API routes (รอ Ball ทำ Phase 0)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. ตรวจสอบว่า date/time input มี `style={{ colorScheme: 'dark' }}` (support Chrome/Edge/Safari เท่านั้น)

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.5b เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.5c — Accounts Page (Part 3: Main Component)**
