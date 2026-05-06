// src/app/(admin)/dashboard/games/page.tsx
// หน้าจัดการเกม — เพิ่มเกมด้วยมือ + ตารางเกมทั้งหมด + ลบ
// ไผ่ ดูแลไฟล์นี้

'use client'

import { useState, useEffect } from 'react'

interface GameRow {
  id: number
  title: string
  title_en: string | null
  image_url: string | null
  genre: string | null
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

// ฟอร์มเพิ่มเกม
function AddGameForm({ onSaved }: { onSaved: () => void }) {
  const [title, setTitle] = useState('')
  const [genre, setGenre] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(false)

    const res = await fetch('/api/admin/games', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ title: title.trim(), genre: genre || undefined, image_url: imageUrl || undefined }),
    })
    const json = await res.json()
    setSaving(false)

    if (!res.ok) { setError(json?.error?.message ?? 'เกิดข้อผิดพลาด'); return }

    setTitle('')
    setGenre('')
    setImageUrl('')
    setSuccess(true)
    onSaved()
  }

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
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </div>

        {/* แนวเกม */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">แนวเกม</label>
          <input
            className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            placeholder="เช่น Action, RPG, Sports"
            value={genre}
            onChange={e => setGenre(e.target.value)}
          />
        </div>

        {/* URL รูปภาพ */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">URL รูปภาพ</label>
          <input
            className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            placeholder="https://..."
            value={imageUrl}
            onChange={e => setImageUrl(e.target.value)}
          />
        </div>

        {error && <p className="text-red-400 text-xs">{error}</p>}
        {success && <p className="text-green-400 text-xs">เพิ่มเกมสำเร็จ</p>}

        <div className="flex justify-end">
          {/* ปุ่มเพิ่มเกม */}
          <button type="submit" disabled={saving}
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-accent-blue text-white hover:opacity-90 transition-opacity disabled:opacity-50">
            {saving ? 'กำลังบันทึก...' : 'เพิ่มเกม'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function GamesPage() {
  const [games, setGames] = useState<GameRow[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<number | null>(null)

  async function fetchGames() {
    setLoading(true)
    const res = await fetch('/api/admin/games', { headers: authHeaders() })
    const json = await res.json()
    setGames(json.data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchGames() }, [])

  async function handleDelete(id: number) {
    await fetch(`/api/admin/games/${id}`, { method: 'DELETE', headers: authHeaders() })
    setDeleteId(null)
    fetchGames()
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <h1 className="text-xl font-bold text-text-primary">จัดการเกม</h1>

      <AddGameForm onSaved={fetchGames} />

      {/* ตารางเกมทั้งหมด */}
      <div>
        <h2 className="text-base font-bold text-text-primary mb-3">คลังเกมทั้งหมด ({games.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-secondary-bg text-text-secondary text-left">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">ชื่อเกม</th>
                <th className="px-4 py-3 font-medium">แนวเกม</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-text-secondary">กำลังโหลด...</td></tr>
              ) : games.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-text-secondary">ยังไม่มีเกม</td></tr>
              ) : (
                games.map(g => (
                  <tr key={g.id} className="border-t border-border hover:bg-card-bg/50 transition-colors">
                    <td className="px-4 py-3 text-text-secondary">{g.id}</td>
                    <td className="px-4 py-3 text-text-primary font-medium">
                      <div className="flex items-center gap-2">
                        {g.image_url && (
                          <img src={g.image_url} alt={g.title} className="w-8 h-8 rounded object-cover flex-shrink-0"
                            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                        )}
                        <span>{g.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-text-secondary">{g.genre ?? '—'}</td>
                    <td className="px-4 py-3">
                      {/* ปุ่มลบเกม */}
                      <button onClick={() => setDeleteId(g.id)}
                        className="px-2 py-1 rounded text-xs border border-red-800 text-red-400 hover:bg-red-900/30 transition-colors">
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

      {/* confirm ลบ */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-secondary-bg border border-border rounded-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-text-primary mb-2">ยืนยันการลบ</h2>
            <p className="text-text-secondary text-sm mb-4">ต้องการลบเกมนี้ใช่หรือไม่?</p>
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
