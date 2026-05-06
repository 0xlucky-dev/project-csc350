// src/app/(admin)/dashboard/settings/page.tsx
// หน้าตั้งค่าระบบ — แก้ไข URL Line, Facebook, ฯลฯ
// ไผ่ ดูแลไฟล์นี้

'use client'

import { useState, useEffect } from 'react'

interface SettingRow {
  id: number
  setting_key: string
  setting_value: string | null
  description: string | null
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

// แถว setting แต่ละตัว
function SettingItem({ setting, onSaved }: { setting: SettingRow; onSaved: () => void }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(setting.setting_value ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const res = await fetch(`/api/admin/settings/${setting.setting_key}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ value: value || null }),
    })
    const json = await res.json()
    setSaving(false)

    if (!res.ok) { setError(json?.error?.message ?? 'เกิดข้อผิดพลาด'); return }
    setEditing(false)
    onSaved()
  }

  return (
    <div className="border-t border-border first:border-t-0">
      {editing ? (
        <form onSubmit={handleSave} className="px-4 py-4 flex flex-col gap-2">
          <p className="text-sm font-semibold text-text-primary">{setting.setting_key}</p>
          {setting.description && <p className="text-xs text-text-secondary">{setting.description}</p>}
          {/* input แก้ไขค่า setting */}
          <input
            type="text"
            className="w-full bg-card-bg border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            value={value}
            onChange={e => { setValue(e.target.value); setError(null) }}
            placeholder="ว่างเปล่า = ล้างค่า"
          />
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => { setValue(setting.setting_value ?? ''); setEditing(false) }}
              className="px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:bg-card-bg">
              ยกเลิก
            </button>
            {/* ปุ่มบันทึก setting */}
            <button type="submit" disabled={saving}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-blue text-white hover:opacity-90 disabled:opacity-50">
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      ) : (
        <div className="px-4 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-text-primary">{setting.setting_key}</p>
            {setting.description && <p className="text-xs text-text-secondary mt-0.5">{setting.description}</p>}
            <p className="text-sm mt-1 break-all">
              {setting.setting_value
                ? <span className="text-text-primary">{setting.setting_value}</span>
                : <span className="italic text-gray-500">ไม่ได้ตั้งค่า</span>
              }
            </p>
          </div>
          <button onClick={() => setEditing(true)}
            className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border text-accent-blue hover:bg-card-bg transition-colors">
            แก้ไข
          </button>
        </div>
      )}
    </div>
  )
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingRow[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchSettings() {
    setLoading(true)
    const res = await fetch('/api/admin/settings', { headers: authHeaders() })
    const json = await res.json()
    setSettings(json.data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchSettings() }, [])

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-text-primary mb-2">ตั้งค่าระบบ</h1>
      <p className="text-sm text-text-secondary mb-6">จัดการค่าต่างๆ เช่น ลิงก์ติดต่อ</p>

      {loading ? (
        <p className="text-center text-text-secondary py-12">กำลังโหลด...</p>
      ) : settings.length === 0 ? (
        <p className="text-center text-text-secondary py-12">ไม่มีการตั้งค่า</p>
      ) : (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden">
          {settings.map(s => (
            <SettingItem key={s.id} setting={s} onSaved={fetchSettings} />
          ))}
        </div>
      )}
    </div>
  )
}
