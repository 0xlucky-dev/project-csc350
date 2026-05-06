// src/app/(admin)/dashboard/accounts/page.tsx
// หน้าจัดการไอดี — เพิ่ม/แก้ไข/ลบ + ค้นหา + เลือกเกม
// ไผ่ ดูแลไฟล์นี้

'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

// ── Types ──────────────────────────────────────────────────────────────────

interface Game {
  id: number
  title: string
  image_url: string | null
  genre: string | null
}

interface AccountRow {
  id: number
  account_number: string
  notes: string | null
  game_count: number
  games: Game[]
  price_ps5_own: number | null
  price_ps5_shop: number | null
  price_ps4: number | null
  status_ps5_own: 'available' | 'rented'
  status_ps5_shop: 'available' | 'rented'
  status_ps4: 'available' | 'rented'
  rented_until_ps5_own: string | null
  rented_until_ps5_shop: string | null
  rented_until_ps4: string | null
}

interface FormState {
  notes: string
  selectedGames: Game[]
  price_ps5_own: string
  price_ps5_shop: string
  price_ps4: string
  status_ps5_own: 'available' | 'rented'
  status_ps5_shop: 'available' | 'rented'
  status_ps4: 'available' | 'rented'
  rented_until_ps5_own: string
  rented_until_ps5_shop: string
  rented_until_ps4: string
}

const EMPTY_FORM: FormState = {
  notes: '',
  selectedGames: [],
  price_ps5_own: '',
  price_ps5_shop: '',
  price_ps4: '',
  status_ps5_own: 'available',
  status_ps5_shop: 'available',
  status_ps4: 'available',
  rented_until_ps5_own: '',
  rented_until_ps5_shop: '',
  rented_until_ps4: '',
}

// ── helpers ────────────────────────────────────────────────────────────────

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

// ── Game Search Autocomplete ───────────────────────────────────────────────

function GameSearch({ onSelect, selectedIds }: { onSelect: (g: Game) => void; selectedIds: number[] }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Game[]>([])
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (query.length < 2) { setResults([]); return }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/admin/games/search?q=${encodeURIComponent(query)}`, { headers: authHeaders() })
      const json = await res.json()
      setResults((json.data ?? []).filter((g: Game) => !selectedIds.includes(g.id)))
      setShow(true)
    }, 300)
    return () => clearTimeout(t)
  }, [query, selectedIds])

  return (
    <div className="relative">
      {/* input ค้นหาเกม */}
      <input
        type="text"
        placeholder="พิมพ์ชื่อเกมเพื่อค้นหา..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => setShow(true)}
        onBlur={() => setTimeout(() => setShow(false), 200)}
        className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
      />
      {show && results.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-card-bg border border-border rounded-lg shadow-xl max-h-60 overflow-y-auto">
          {results.map(game => (
            <button
              key={game.id}
              type="button"
              onClick={() => { onSelect(game); setQuery(''); setResults([]) }}
              className="w-full px-3 py-2 text-left hover:bg-secondary-bg transition-colors flex items-center gap-2"
            >
              {game.image_url && (
                <div className="relative w-8 h-8 flex-shrink-0">
                  <Image src={game.image_url} alt={game.title} fill className="object-cover rounded" />
                </div>
              )}
              <span className="text-text-primary text-sm">{game.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Account Form Modal ─────────────────────────────────────────────────────

function AccountModal({ initial, editId, nextNumber, onClose, onSaved }: {
  initial: FormState | null
  editId?: number
  nextNumber?: number
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<FormState>(initial ?? EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const payload = {
      account_number: editId ? undefined : String(nextNumber),
      notes: form.notes || undefined,
      game_ids: form.selectedGames.map(g => g.id),
      price_ps5_own: form.price_ps5_own ? parseFloat(form.price_ps5_own) : null,
      price_ps5_shop: form.price_ps5_shop ? parseFloat(form.price_ps5_shop) : null,
      price_ps4: form.price_ps4 ? parseFloat(form.price_ps4) : null,
      status_ps5_own: form.status_ps5_own,
      status_ps5_shop: form.status_ps5_shop,
      status_ps4: form.status_ps4,
      rented_until_ps5_own: form.rented_until_ps5_own || null,
      rented_until_ps5_shop: form.rented_until_ps5_shop || null,
      rented_until_ps4: form.rented_until_ps4 || null,
    }

    const url = editId ? `/api/admin/accounts/${editId}` : '/api/admin/accounts'
    const method = editId ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(payload) })
      const json = await res.json()
      if (!res.ok) { setError(json?.error?.message ?? 'เกิดข้อผิดพลาด'); setSaving(false); return }
      onSaved()
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 overflow-y-auto py-8">
      <div className="bg-secondary-bg border border-border rounded-xl w-full max-w-2xl p-6 shadow-2xl my-auto">
        <h2 className="text-lg font-bold text-text-primary mb-4">
          {editId ? 'แก้ไขไอดี' : `เพิ่มไอดีใหม่ (No.${nextNumber})`}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* ราคา 3 ประเภท */}
          <div className="grid grid-cols-3 gap-3">
            {(['ps5_own', 'ps5_shop', 'ps4'] as const).map(type => (
              <div key={type}>
                <label className="block text-sm text-text-secondary mb-1">
                  {type === 'ps5_own' ? 'PS5 ตัวเอง' : type === 'ps5_shop' ? 'PS5 ร้าน' : 'PS4'}
                </label>
                {/* input ราคา */}
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
                  value={form[`price_${type}` as keyof FormState] as string}
                  onChange={e => setForm(f => ({ ...f, [`price_${type}`]: e.target.value }))}
                />
              </div>
            ))}
          </div>

          {/* ค้นหาเกม */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">เพิ่มเกม</label>
            <GameSearch
              onSelect={g => { if (!form.selectedGames.find(s => s.id === g.id)) setForm(f => ({ ...f, selectedGames: [...f.selectedGames, g] })) }}
              selectedIds={form.selectedGames.map(g => g.id)}
            />
          </div>

          {/* tags เกมที่เลือก */}
          {form.selectedGames.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.selectedGames.map(g => (
                <div key={g.id} className="flex items-center gap-2 px-3 py-1.5 bg-accent-blue/20 border border-accent-blue/30 rounded-full text-sm">
                  <span className="text-text-primary">{g.title}</span>
                  {/* ปุ่ม X ลบเกมออก */}
                  <button type="button" onClick={() => setForm(f => ({ ...f, selectedGames: f.selectedGames.filter(s => s.id !== g.id) }))}
                    className="text-text-secondary hover:text-red-400 font-bold text-lg leading-none">×</button>
                </div>
              ))}
            </div>
          )}

          {/* สถานะการเช่า */}
          <div className="border border-border rounded-lg p-3 space-y-3">
            <h3 className="text-sm font-semibold text-text-primary">สถานะการเช่า</h3>
            {(['ps5_own', 'ps5_shop', 'ps4'] as const).map(type => (
              <div key={type} className="flex flex-wrap gap-2 items-center">
                <span className="text-xs text-accent-blue font-semibold w-24">
                  {type === 'ps5_own' ? 'PS5 ตัวเอง' : type === 'ps5_shop' ? 'PS5 ร้าน' : 'PS4'}
                </span>
                {/* dropdown สถานะ */}
                <select
                  className="bg-card-bg border border-border rounded px-2 py-1 text-xs text-text-primary"
                  value={form[`status_${type}` as keyof FormState] as string}
                  onChange={e => setForm(f => ({ ...f, [`status_${type}`]: e.target.value }))}
                >
                  <option value="available">ว่าง</option>
                  <option value="rented">เช่าแล้ว</option>
                </select>
                {/* input วันหมดอายุ (แสดงเฉพาะตอน rented) */}
                {form[`status_${type}` as keyof FormState] === 'rented' && (
                  <input
                    type="datetime-local"
                    className="bg-card-bg border border-border rounded px-2 py-1 text-xs text-text-primary"
                    style={{ colorScheme: 'dark' }}
                    value={form[`rented_until_${type}` as keyof FormState] as string}
                    onChange={e => setForm(f => ({ ...f, [`rented_until_${type}`]: e.target.value }))}
                  />
                )}
              </div>
            ))}
          </div>

          {/* หมายเหตุ */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">หมายเหตุ</label>
            <textarea
              rows={2}
              className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue resize-none"
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <div className="flex gap-2 justify-end mt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-text-secondary border border-border hover:bg-card-bg transition-colors">
              ยกเลิก
            </button>
            {/* ปุ่มบันทึก */}
            <button type="submit" disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent-blue text-white hover:opacity-90 transition-opacity disabled:opacity-50">
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<AccountRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editAccount, setEditAccount] = useState<AccountRow | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)

  async function fetchAccounts() {
    setLoading(true)
    const res = await fetch('/api/admin/accounts', { headers: authHeaders() })
    const json = await res.json()
    setAccounts(json.data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchAccounts() }, [])

  // หาเลขไอดีถัดไป
  const nextNumber = (() => {
    if (accounts.length === 0) return 1
    const nums = accounts.map(a => parseInt(a.account_number) || 0).sort((a, b) => a - b)
    for (let i = 1; i <= nums.length; i++) {
      if (!nums.includes(i)) return i
    }
    return Math.max(...nums) + 1
  })()

  // filter ตาม search
  const filtered = accounts.filter(a => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return a.account_number.includes(q) || a.games?.some(g => g.title.toLowerCase().includes(q))
  })

  function toFormState(a: AccountRow): FormState {
    return {
      notes: a.notes ?? '',
      selectedGames: a.games ?? [],
      price_ps5_own: a.price_ps5_own?.toString() ?? '',
      price_ps5_shop: a.price_ps5_shop?.toString() ?? '',
      price_ps4: a.price_ps4?.toString() ?? '',
      status_ps5_own: a.status_ps5_own,
      status_ps5_shop: a.status_ps5_shop,
      status_ps4: a.status_ps4,
      rented_until_ps5_own: a.rented_until_ps5_own ? new Date(a.rented_until_ps5_own).toISOString().slice(0, 16) : '',
      rented_until_ps5_shop: a.rented_until_ps5_shop ? new Date(a.rented_until_ps5_shop).toISOString().slice(0, 16) : '',
      rented_until_ps4: a.rented_until_ps4 ? new Date(a.rented_until_ps4).toISOString().slice(0, 16) : '',
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/admin/accounts/${id}`, { method: 'DELETE', headers: authHeaders() })
    setDeleteId(null)
    fetchAccounts()
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">จัดการไอดี</h1>
        {/* ปุ่มเพิ่มไอดี */}
        <button onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent-blue text-white hover:opacity-90 transition-opacity">
          + เพิ่มไอดี
        </button>
      </div>

      {/* ช่องค้นหา */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="ค้นหาด้วยหมายเลขหรือชื่อเกม..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full max-w-md bg-card-bg border border-border rounded-lg px-4 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
        />
      </div>

      {loading ? (
        <p className="text-center text-text-secondary py-12">กำลังโหลด...</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filtered.map(acc => {
            const hasRented = acc.status_ps5_own === 'rented' || acc.status_ps5_shop === 'rented' || acc.status_ps4 === 'rented'
            return (
              <div key={acc.id} className="bg-card-bg border border-border rounded-lg overflow-hidden hover:border-accent-blue/50 transition-colors">
                <div className="p-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-text-primary font-semibold text-xs">No.{acc.account_number}</span>
                    {hasRented && <span className="text-[10px] px-1 py-0.5 rounded bg-red-500/20 text-red-400">เช่า</span>}
                  </div>
                  <p className="text-text-secondary text-[10px] mb-2">{acc.games.length} เกม</p>
                  <div className="flex gap-1">
                    {/* ปุ่มแก้ไข */}
                    <button onClick={() => setEditAccount(acc)}
                      className="flex-1 px-2 py-1 rounded text-xs border border-border text-accent-blue hover:bg-secondary-bg transition-colors">
                      แก้ไข
                    </button>
                    {/* ปุ่มลบ */}
                    <button onClick={() => setDeleteId(acc.id)}
                      className="flex-1 px-2 py-1 rounded text-xs border border-red-800 text-red-400 hover:bg-red-900/30 transition-colors">
                      ลบ
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* modal เพิ่ม */}
      {showAdd && (
        <AccountModal
          initial={null}
          nextNumber={nextNumber}
          onClose={() => setShowAdd(false)}
          onSaved={() => { setShowAdd(false); fetchAccounts() }}
        />
      )}

      {/* modal แก้ไข */}
      {editAccount && (
        <AccountModal
          initial={toFormState(editAccount)}
          editId={editAccount.id}
          onClose={() => setEditAccount(null)}
          onSaved={() => { setEditAccount(null); fetchAccounts() }}
        />
      )}

      {/* confirm ลบ */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-secondary-bg border border-border rounded-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-text-primary mb-2">ยืนยันการลบ</h2>
            <p className="text-text-secondary text-sm mb-4">ต้องการลบไอดีนี้ใช่หรือไม่?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg text-sm text-text-secondary border border-border hover:bg-card-bg">
                ยกเลิก
              </button>
              <button onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700">
                ลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
