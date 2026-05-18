# Step 1B.5c — Accounts Page (Part 3: Main Component)

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/accounts/page.tsx` (ต่อจาก Part 2)  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 35–40 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าจัดการไอดี (Part 3) — Main Component

**Part 3 นี้ประกอบด้วย:**
- Main page component (AccountsPage)
- State management (accounts, loading, error, modals)
- Helper functions (fetchAccounts, toFormState, nextAccountNumber, filter)
- JSX (header, search, grid, modals)

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Main component header + state

**คัดลอกโค้ดนี้ต่อจาก DeleteDialog (Part 2):**

```tsx
// ── Main Page ─────────────────────────────────────────────────────────────────

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<AccountRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Modal state
  const [showAdd, setShowAdd] = useState(false)
  const [editAccount, setEditAccount] = useState<AccountRow | null>(null)
  const [deleteAccount, setDeleteAccount] = useState<AccountRow | null>(null)
```

**อธิบาย:**

`accounts` — รายการไอดีทั้งหมด

`showAdd` — แสดง modal เพิ่มไอดีใหม่

`editAccount` — account ที่กำลังแก้ไข (null = ไม่ได้แก้ไข)

`deleteAccount` — account ที่กำลังจะลบ (null = ไม่ได้ลบ)

---

### ส่วนที่ 2 — fetchAccounts function

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
  async function fetchAccounts() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/accounts', { headers: authHeaders() })
      
      // ถ้า unauthorized redirect ไป login
      if (res.status === 401) {
        window.location.href = '/login'
        return
      }
      
      if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ')
      const json = await res.json()
      setAccounts(json.data ?? [])
    } catch (err: any) {
      setError(err.message ?? 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAccounts() }, [])
```

**อธิบาย:**

`useEffect(() => { fetchAccounts() }, [])` — fetch ครั้งแรกตอน mount

`res.status === 401` — ถ้าไม่มี token หรือหมดอายุ redirect ไป login

`finally` — set loading = false ไม่ว่าจะสำเร็จหรือ error

---

### ส่วนที่ 3 — toFormState helper

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
  function toFormState(a: AccountRow): AccountFormState {
    // Helper แยก datetime เป็น date + time
    const splitDatetime = (dt: string | null) => {
      if (!dt) return { date: '', time: '' }
      const d = new Date(dt)
      return {
        date: d.toISOString().split('T')[0],  // YYYY-MM-DD
        time: d.toTimeString().slice(0, 5)    // HH:MM
      }
    }

    const legacy = splitDatetime(a.rented_until)
    const ps5Own = splitDatetime(a.rented_until_ps5_own)
    const ps5Shop = splitDatetime(a.rented_until_ps5_shop)
    const ps4 = splitDatetime(a.rented_until_ps4)

    return {
      status: a.status,
      rented_until: legacy.date,
      rented_time: legacy.time,
      notes: a.notes ?? '',
      selectedGames: a.games ?? [],
      price_ps5_own: a.price_ps5_own?.toString() ?? '',
      price_ps5_shop: a.price_ps5_shop?.toString() ?? '',
      price_ps4: a.price_ps4?.toString() ?? '',
      status_ps5_own: a.status_ps5_own || 'available',
      status_ps5_shop: a.status_ps5_shop || 'available',
      status_ps4: a.status_ps4 || 'available',
      rented_until_ps5_own: ps5Own.date,
      rented_time_ps5_own: ps5Own.time,
      rented_until_ps5_shop: ps5Shop.date,
      rented_time_ps5_shop: ps5Shop.time,
      rented_until_ps4: ps4.date,
      rented_time_ps4: ps4.time,
    }
  }
```

**อธิบาย:**

`toFormState` — แปลง AccountRow เป็น AccountFormState สำหรับ edit mode

`splitDatetime` — แยก ISO datetime เป็น date + time สำหรับ input

`toISOString().split('T')[0]` — เอาแค่ส่วน date (YYYY-MM-DD)

`toTimeString().slice(0, 5)` — เอาแค่ส่วน time (HH:MM)

---

### ส่วนที่ 4 — nextAccountNumber calculation

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
  // คำนวณหมายเลขไอดีถัดไป (หาช่องว่างใน sequence)
  const nextAccountNumber = (() => {
    if (accounts.length === 0) return 1
    
    const accountNumbers = accounts.map(a => parseInt(a.account_number) || 0).sort((a, b) => a - b)
    
    // หาช่องว่างแรกใน sequence
    for (let i = 1; i <= accountNumbers.length; i++) {
      if (!accountNumbers.includes(i)) {
        return i
      }
    }
    
    // ไม่มีช่องว่าง ใช้เลขถัดไป
    return Math.max(...accountNumbers) + 1
  })()
```

**อธิบาย:**

**ตัวอย่าง:**
- มีไอดี [1, 2, 4, 5] → คืน 3 (เติมช่องว่าง)
- มีไอดี [1, 2, 3] → คืน 4 (ไม่มีช่องว่าง)
- ไม่มีไอดี → คืน 1

`parseInt(a.account_number) || 0` — แปลง string เป็น number (ถ้าแปลงไม่ได้ใช้ 0)

---

### ส่วนที่ 5 — Filter accounts

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
  // กรองไอดีตาม search query (หมายเลขไอดีหรือชื่อเกม)
  const filteredAccounts = accounts.filter(account => {
    if (!searchQuery.trim()) return true
    
    const query = searchQuery.toLowerCase().trim()
    const normalizedQuery = query.replace(/\s+/g, '')  // ลบช่องว่างทั้งหมด
    
    // ค้นหาด้วยหมายเลขไอดี
    if (account.account_number.toLowerCase().includes(query)) return true
    
    // ค้นหาด้วยชื่อเกม
    return account.games?.some(game => {
      const gameTitle = game.title.toLowerCase()
      const normalizedTitle = gameTitle.replace(/\s+/g, '')
      return gameTitle.includes(query) || normalizedTitle.includes(normalizedQuery)
    })
  })
```

**อธิบาย:**

`normalizedQuery` — ลบช่องว่างเพื่อค้นหาแบบไม่สนช่องว่าง (เช่น "spiderman" จะเจอ "Spider Man")

`some()` — คืน true ถ้ามีอย่างน้อย 1 เกมที่ match

---

### ส่วนที่ 6 — JSX (header + search)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```tsx
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">จัดการไอดี</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent-blue text-white hover:opacity-90 transition-opacity"
        >
          + เพิ่มไอดี
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="ค้นหาด้วยหมายเลขไอดีหรือชื่อเกม..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full max-w-md bg-card-bg border border-border rounded-lg px-4 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
        />
        {searchQuery && (
          <p className="text-text-secondary text-sm mt-2">
            พบ {filteredAccounts.length} ไอดี
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-900/40 border border-red-700 text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchAccounts} className="ml-4 underline text-xs">ลองใหม่</button>
        </div>
      )}
```

**อธิบาย:**

`max-w-md` — search box กว้างสูงสุด 448px

`{searchQuery && ...}` — แสดงจำนวนผลลัพธ์ถ้ามีการค้นหา

---

### ส่วนที่ 7 — JSX (grid view)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 6:**

```tsx
      {/* Grid View */}
      {loading ? (
        <div className="text-center py-12 text-text-secondary">กำลังโหลด...</div>
      ) : filteredAccounts.length === 0 ? (
        <div className="text-center py-12 text-text-secondary">
          {searchQuery ? 'ไม่พบไอดีที่ค้นหา' : 'ยังไม่มีไอดี'}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
          {filteredAccounts.map((account) => (
            <div
              key={account.id}
              className="bg-card-bg border border-border rounded-lg overflow-hidden hover:border-accent-blue/50 transition-colors"
            >
              {/* Collage */}
              <div className="aspect-square relative">
                <GameCollage games={account.games} />
              </div>

              {/* Info */}
              <div className="p-1.5">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-bold text-text-primary">
                    ไอดี No.{account.account_number}
                  </h3>
                  <StatusBadge status={account.status} />
                </div>

                <div className="text-xs text-text-secondary mb-1">
                  <div>เกม: {account.game_count} เกม</div>
                  {account.rented_until && (
                    <div className="truncate">คืน: {new Date(account.rented_until).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                  )}
                </div>

                {/* Game List */}
                {account.games.length > 0 && (
                  <div className="mb-1 max-h-16 overflow-y-auto">
                    <div className="text-xs text-text-secondary space-y-0.5">
                      {account.games.slice(0, 5).map((game) => (
                        <div key={game.id} className="truncate">• {game.title}</div>
                      ))}
                      {account.games.length > 5 && (
                        <div className="text-accent-blue">+ อีก {account.games.length - 5} เกม</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setEditAccount(account)}
                    className="flex-1 px-2 py-1 rounded text-xs border border-accent-blue text-accent-blue hover:bg-accent-blue/10 transition-colors"
                  >
                    แก้ไข
                  </button>
                  <button
                    onClick={() => setDeleteAccount(account)}
                    className="flex-1 px-2 py-1 rounded text-xs border border-red-800 text-red-400 hover:bg-red-900/30 transition-colors"
                  >
                    ลบ
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
```

**อธิบาย:**

`grid-cols-2 ... 2xl:grid-cols-6` — responsive: 2 cols (mobile) → 6 cols (2xl)

`aspect-square` — collage เป็นสี่เหลี่ยมจัตุรัส

`toLocaleDateString('th-TH', ...)` — แสดงวันที่แบบไทย (เช่น "15 มิ.ย. 2568")

`slice(0, 5)` — แสดงแค่ 5 เกมแรก

`max-h-16 overflow-y-auto` — scroll ได้ถ้ารายการเกมยาว

---

### ส่วนที่ 8 — JSX (modals)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 7:**

```tsx
      {/* Add Modal */}
      {showAdd && (
        <AccountModal
          initial={null}
          nextAccountNumber={nextAccountNumber}
          onClose={() => setShowAdd(false)}
          onSaved={() => { setShowAdd(false); fetchAccounts() }}
        />
      )}

      {/* Edit Modal */}
      {editAccount && (
        <AccountModal
          initial={toFormState(editAccount)}
          editId={editAccount.id}
          onClose={() => setEditAccount(null)}
          onSaved={() => { setEditAccount(null); fetchAccounts() }}
        />
      )}

      {/* Delete Dialog */}
      {deleteAccount && (
        <DeleteDialog
          account={deleteAccount}
          onClose={() => setDeleteAccount(null)}
          onDeleted={() => { setDeleteAccount(null); fetchAccounts() }}
        />
      )}
    </div>
  )
}
```

**อธิบาย:**

**Add Modal:**
- `initial={null}` — add mode
- `nextAccountNumber` — หมายเลขไอดีถัดไป

**Edit Modal:**
- `initial={toFormState(editAccount)}` — แปลง account เป็น form state
- `editId={editAccount.id}` — edit mode

**Delete Dialog:**
- `onDeleted` — ปิด dialog + refresh data

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API routes `/api/admin/accounts` และ `/api/admin/games/search` (รอ Ball ทำ Phase 0 เสร็จ)
- ยังไม่มีไฟล์ `public/shop_logo.png`

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. ตรวจสอบว่ามี 401 redirect ใน fetchAccounts แล้ว ✅
4. เมื่อ Ball ทำ API routes เสร็จแล้ว:
   - รัน `npm run dev` แล้วเปิด http://localhost:7001/dashboard/accounts
   - ทดสอบ: เพิ่มไอดีใหม่, แก้ไขไอดี, ลบไอดี, ค้นหาไอดี

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.5c เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.6 — Games Management Page**
