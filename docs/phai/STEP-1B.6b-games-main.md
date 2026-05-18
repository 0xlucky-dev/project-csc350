# Step 1B.6b — Games Management (Part 2: Main Component)

**ไฟล์ที่ต้องแก้:** `apps/admin/src/app/dashboard/games/page.tsx` (ต่อจาก Part 1)  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 20–25 นาที

---

## ทำอะไรใน step นี้?

สร้างหน้าจัดการเกม (Part 2) — Main Component

**Part 2 นี้ประกอบด้วย:**
- Main page component (GamesPage)
- State management (games, loading, error, deleteGame)
- fetchGames function
- JSX (header, add form, table, delete dialog)

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Main component header + state

**คัดลอกโค้ดนี้ต่อจาก AddGameForm (Part 1):**

```tsx
// ── Main Page ─────────────────────────────────────────────────────────────────

export default function GamesPage() {
  const [games, setGames] = useState<GameRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteGame, setDeleteGame] = useState<GameRow | null>(null)
```

**อธิบาย:**

`games` — รายการเกมทั้งหมด

`deleteGame` — เกมที่กำลังจะลบ (null = ไม่ได้ลบ)

---

### ส่วนที่ 2 — fetchGames function

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```tsx
  async function fetchGames() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/games', { headers: authHeaders() })
      if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ')
      const json = await res.json()
      setGames(json.data ?? [])
    } catch (err: any) {
      setError(err.message ?? 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchGames() }, [])
```

**อธิบาย:**

`useEffect(() => { fetchGames() }, [])` — fetch ครั้งแรกตอน mount

**หมายเหตุ:** ไม่มี 401 redirect เพราะ middleware จะจัดการให้อยู่แล้ว

---

### ส่วนที่ 3 — JSX (header + error)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```tsx
  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <h1 className="text-xl font-bold text-text-primary">จัดการเกม</h1>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-lg bg-red-900/40 border border-red-700 text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchGames} className="ml-4 underline text-xs">ลองใหม่</button>
        </div>
      )}

      {/* Add Game Form */}
      <AddGameForm onSaved={fetchGames} />
```

**อธิบาย:**

`flex flex-col gap-6` — layout แนวตั้ง ช่องว่าง 24px

`AddGameForm onSaved={fetchGames}` — refresh game list หลังเพิ่มเกมสำเร็จ

---

### ส่วนที่ 4 — JSX (game table)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```tsx
      {/* Game Library */}
      <div>
        <h2 className="text-base font-bold text-text-primary mb-3">
          คลังเกมทั้งหมด ({games.length})
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-secondary-bg text-text-secondary text-left">
                <th className="px-4 py-3 font-medium whitespace-nowrap">ID</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">ชื่อเกม</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">แนวเกม</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-text-secondary">
                    กำลังโหลด...
                  </td>
                </tr>
              ) : games.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-text-secondary">
                    ยังไม่มีเกม
                  </td>
                </tr>
              ) : (
                games.map((g) => (
                  <tr key={g.id} className="border-t border-border hover:bg-card-bg/50 transition-colors">
                    <td className="px-4 py-3 text-text-secondary whitespace-nowrap">{g.id}</td>
                    <td className="px-4 py-3 text-text-primary font-medium">
                      <div className="flex items-center gap-2">
                        {g.thumbnail_url || g.image_url ? (
                          <img
                            src={g.thumbnail_url ?? g.image_url ?? ''}
                            alt={g.title}
                            className="w-8 h-8 rounded object-cover flex-shrink-0"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                          />
                        ) : null}
                        <span>{g.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-text-secondary whitespace-nowrap">
                      {g.genre ?? '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        onClick={() => setDeleteGame(g)}
                        className="px-2 py-1 rounded text-xs border border-red-800 text-red-400 hover:bg-red-900/30 transition-colors"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
```

**อธิบาย:**

`overflow-x-auto` — scroll ได้ถ้าตารางกว้างเกิน (responsive)

`colSpan={4}` — ขยาย cell ให้ครอบ 4 columns

`whitespace-nowrap` — ไม่ขึ้นบรรทัดใหม่

`onError` — ซ่อนรูปถ้าโหลดไม่ได้

`g.genre ?? '—'` — แสดง "—" ถ้าไม่มี genre

`hover:bg-card-bg/50` — เปลี่ยนสีพื้นหลังตอน hover (โปร่งแสง 50%)

---

### ส่วนที่ 5 — JSX (delete dialog)

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```tsx
      {/* Delete Dialog */}
      {deleteGame && (
        <DeleteDialog
          game={deleteGame}
          onClose={() => setDeleteGame(null)}
          onDeleted={() => { setDeleteGame(null); fetchGames() }}
        />
      )}
    </div>
  )
}
```

**อธิบาย:**

`onDeleted` — ปิด dialog + refresh game list

---

## ตรวจสอบว่าถูกต้อง

**หมายเหตุ:** Step นี้ยังรันไม่ได้เพราะ:
- ยังไม่มี API routes `/api/admin/games` (GET, POST, DELETE) (รอ Ball ทำ Phase 0 เสร็จ)

**ตรวจสอบ:**
1. บันทึกไฟล์
2. ไม่มี TypeScript error
3. เมื่อ Ball ทำ API routes เสร็จแล้ว:
   - รัน `npm run dev` แล้วเปิด http://localhost:7001/dashboard/games
   - ทดสอบ: เพิ่มเกมใหม่, ลบเกม, ดูรายการเกมทั้งหมด

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 1B.6b เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 1B.7 — Users Management Page**
