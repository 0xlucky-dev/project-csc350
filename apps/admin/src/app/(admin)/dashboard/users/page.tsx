// src/app/(admin)/dashboard/users/page.tsx
// หน้าจัดการ admin users — เพิ่ม/แก้ไข/ลบ
// ไผ่ ดูแลไฟล์นี้

'use client'

import { useState, useEffect } from 'react'

interface AdminUser {
  id: number
  username: string
  role: 'super_admin' | 'user'
  created_at: string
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

// Modal ทั่วไป
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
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

const inputCls = 'w-full bg-background border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-accent-blue'
const btnCls = 'w-full bg-accent-blue hover:opacity-90 text-white rounded-lg py-2 font-medium transition-opacity disabled:opacity-50'

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [editUser, setEditUser] = useState<AdminUser | null>(null)
  const [deleteUser, setDeleteUser] = useState<AdminUser | null>(null)
  const [formUsername, setFormUsername] = useState('')
  const [formPassword, setFormPassword] = useState('')
  const [formRole, setFormRole] = useState<'super_admin' | 'user'>('user')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  async function fetchUsers() {
    setLoading(true)
    const res = await fetch('/api/admin/users', { headers: authHeaders() })
    const json = await res.json()
    setUsers(json.data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchUsers() }, [])

  async function handleAdd() {
    if (!formUsername || !formPassword) { setFormError('กรุณากรอกข้อมูลให้ครบ'); return }
    setSaving(true)
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ username: formUsername, password: formPassword, role: formRole }),
    })
    const json = await res.json()
    setSaving(false)
    if (!res.ok) { setFormError(json?.error?.message ?? 'เกิดข้อผิดพลาด'); return }
    setShowAdd(false)
    fetchUsers()
  }

  async function handleEdit() {
    setSaving(true)
    const body: any = {}
    if (formPassword) body.password = formPassword
    body.role = formRole
    const res = await fetch(`/api/admin/users/${editUser!.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(body),
    })
    const json = await res.json()
    setSaving(false)
    if (!res.ok) { setFormError(json?.error?.message ?? 'เกิดข้อผิดพลาด'); return }
    setEditUser(null)
    fetchUsers()
  }

  async function handleDelete() {
    setSaving(true)
    await fetch(`/api/admin/users/${deleteUser!.id}`, { method: 'DELETE', headers: authHeaders() })
    setSaving(false)
    setDeleteUser(null)
    fetchUsers()
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">จัดการผู้ใช้</h1>
        {/* ปุ่มเพิ่ม user */}
        <button onClick={() => { setShowAdd(true); setFormUsername(''); setFormPassword(''); setFormRole('user'); setFormError('') }}
          className="bg-accent-blue hover:opacity-90 text-white px-4 py-2 rounded-lg font-medium transition-opacity">
          + เพิ่มผู้ใช้
        </button>
      </div>

      {loading ? (
        <p className="text-text-secondary">กำลังโหลด...</p>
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
                  <td className="px-4 py-3 text-text-primary font-medium">{user.username}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      user.role === 'super_admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {user.role === 'super_admin' ? 'Super Admin' : 'User'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {new Date(user.created_at).toLocaleDateString('th-TH')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      {/* ปุ่มแก้ไข user */}
                      <button onClick={() => { setEditUser(user); setFormPassword(''); setFormRole(user.role); setFormError('') }}
                        className="text-accent-blue hover:underline text-xs">แก้ไข</button>
                      {/* ปุ่มลบ user */}
                      <button onClick={() => setDeleteUser(user)}
                        className="text-red-400 hover:underline text-xs">ลบ</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* modal เพิ่ม user */}
      {showAdd && (
        <Modal title="เพิ่มผู้ใช้ใหม่" onClose={() => setShowAdd(false)}>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Username</label>
              <input type="text" value={formUsername} onChange={e => setFormUsername(e.target.value)} className={inputCls} placeholder="กรอก username" />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Password</label>
              <input type="password" value={formPassword} onChange={e => setFormPassword(e.target.value)} className={inputCls} placeholder="กรอก password" />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Role</label>
              <select value={formRole} onChange={e => setFormRole(e.target.value as any)} className={inputCls}>
                <option value="user">User</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            {formError && <p className="text-red-400 text-sm">{formError}</p>}
            <button onClick={handleAdd} disabled={saving} className={btnCls}>
              {saving ? 'กำลังบันทึก...' : 'เพิ่มผู้ใช้'}
            </button>
          </div>
        </Modal>
      )}

      {/* modal แก้ไข user */}
      {editUser && (
        <Modal title={`แก้ไข: ${editUser.username}`} onClose={() => setEditUser(null)}>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Password ใหม่ (เว้นว่างถ้าไม่เปลี่ยน)</label>
              <input type="password" value={formPassword} onChange={e => setFormPassword(e.target.value)} className={inputCls} placeholder="กรอก password ใหม่" />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Role</label>
              <select value={formRole} onChange={e => setFormRole(e.target.value as any)} className={inputCls}>
                <option value="user">User</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            {formError && <p className="text-red-400 text-sm">{formError}</p>}
            <button onClick={handleEdit} disabled={saving} className={btnCls}>
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </Modal>
      )}

      {/* modal ยืนยันลบ */}
      {deleteUser && (
        <Modal title="ยืนยันการลบ" onClose={() => setDeleteUser(null)}>
          <p className="text-text-secondary mb-4">ต้องการลบ <span className="text-text-primary font-medium">{deleteUser.username}</span> ใช่ไหม?</p>
          <div className="flex gap-3">
            <button onClick={() => setDeleteUser(null)} className="flex-1 border border-border rounded-lg py-2 text-text-secondary hover:bg-card-bg transition-colors">
              ยกเลิก
            </button>
            <button onClick={handleDelete} disabled={saving} className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-lg py-2 font-medium transition-colors disabled:opacity-50">
              {saving ? 'กำลังลบ...' : 'ลบ'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
