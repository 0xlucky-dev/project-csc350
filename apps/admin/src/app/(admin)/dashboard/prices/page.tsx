// src/app/(admin)/dashboard/prices/page.tsx
// หน้าตั้งราคาเช่า — แก้ไขราคา PS5/PS4 แบบ inline
// ไผ่ ดูแลไฟล์นี้

'use client'

import { useState, useEffect } from 'react'

interface PriceRow {
  id: number
  rental_type: string
  price: number
  duration_days: number
  description: string | null
  is_active: boolean
}

const TYPE_LABELS: Record<string, string> = {
  ps5_own: 'PS5 (เครื่องตัวเอง)',
  ps5_shop: 'PS5 (เครื่องร้าน)',
  ps4: 'PS4',
}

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

// การ์ดราคาแต่ละประเภท
function PriceCard({ row, onSaved }: { row: PriceRow; onSaved: () => void }) {
  const [editing, setEditing] = useState(false)
  const [price, setPrice] = useState(String(row.price))
  const [days, setDays] = useState(String(row.duration_days))
  const [desc, setDesc] = useState(row.description ?? '')
  const [active, setActive] = useState(row.is_active)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const res = await fetch(`/api/admin/prices/${row.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ price: Number(price), duration_days: Number(days), description: desc || undefined, is_active: active }),
    })
    const json = await res.json()
    setSaving(false)

    if (!res.ok) { setError(json?.error?.message ?? 'เกิดข้อผิดพลาด'); return }
    setEditing(false)
    onSaved()
  }

  return (
    <div className="bg-card-bg border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-bold text-text-primary">{TYPE_LABELS[row.rental_type] ?? row.rental_type}</h2>
          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${row.is_active ? 'bg-green-900/60 text-green-300' : 'bg-gray-800 text-gray-400'}`}>
            {row.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
          </span>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border text-accent-blue hover:bg-secondary-bg transition-colors">
            แก้ไข
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          {/* ราคา */}
          <div>
            <label className="block text-xs text-text-secondary mb-1">ราคา (บาท)</label>
            <input type="number" min="0.01" step="0.01" required
              className="w-full bg-secondary-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
              value={price} onChange={e => setPrice(e.target.value)} />
          </div>
          {/* จำนวนวัน */}
          <div>
            <label className="block text-xs text-text-secondary mb-1">จำนวนวัน</label>
            <input type="number" min="1" step="1" required
              className="w-full bg-secondary-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
              value={days} onChange={e => setDays(e.target.value)} />
          </div>
          {/* toggle เปิด/ปิด */}
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setActive(!active)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${active ? 'bg-accent-blue' : 'bg-gray-600'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className="text-sm text-text-secondary">{active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</span>
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setEditing(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:bg-secondary-bg">
              ยกเลิก
            </button>
            {/* ปุ่มบันทึกราคา */}
            <button type="submit" disabled={saving}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-blue text-white hover:opacity-90 disabled:opacity-50">
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">ราคา</span>
            <span className="text-text-primary font-semibold">฿{row.price.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">จำนวนวัน</span>
            <span className="text-text-primary">{row.duration_days} วัน</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function PricesPage() {
  const [prices, setPrices] = useState<PriceRow[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchPrices() {
    setLoading(true)
    const res = await fetch('/api/admin/prices', { headers: authHeaders() })
    const json = await res.json()
    setPrices(json.data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchPrices() }, [])

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-text-primary mb-6">จัดการราคาเช่า</h1>
      {loading ? (
        <p className="text-center text-text-secondary py-12">กำลังโหลด...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prices.map(row => (
            <PriceCard key={row.id} row={row} onSaved={fetchPrices} />
          ))}
        </div>
      )}
    </div>
  )
}
