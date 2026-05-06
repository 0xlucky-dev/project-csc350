// src/components/customer/account/AccountGridWithSearch.tsx
// grid + ช่องค้นหาเกม (autocomplete + tag filter)
// ตัส ดูแลไฟล์นี้ (ส่วน UI) / บอล ดูแล logic การ filter

'use client'

import { useState, useMemo, useEffect } from 'react'
import type { Account, RentalPrice, ContactSettings } from '@/types'
import Header from '../Header'
import AccountGrid from './AccountGrid'

interface AccountGridWithSearchProps {
  accounts: Account[]
  prices: RentalPrice[]
  contactSettings: ContactSettings
}

interface GameOption {
  id: number
  title: string
}

export default function AccountGridWithSearch({ accounts, prices, contactSettings }: AccountGridWithSearchProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGames, setSelectedGames] = useState<GameOption[]>([])
  const [suggestions, setSuggestions] = useState<GameOption[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  // รวบรวมเกมทั้งหมดจากทุก account
  const allGames = useMemo(() => {
    const map = new Map<number, GameOption>()
    accounts.forEach(acc => {
      acc.games?.forEach(g => {
        if (!map.has(g.id)) map.set(g.id, { id: g.id, title: g.title })
      })
    })
    return Array.from(map.values())
  }, [accounts])

  // filter suggestions ตาม searchQuery
  useEffect(() => {
    if (searchQuery.length < 2) { setSuggestions([]); return }

    const q = searchQuery.toLowerCase()
    const filtered = allGames
      .filter(g => !selectedGames.some(s => s.id === g.id))
      .filter(g => g.title.toLowerCase().includes(q))
      .slice(0, 10)

    setSuggestions(filtered)
    setShowSuggestions(filtered.length > 0)
  }, [searchQuery, allGames, selectedGames])

  // filter accounts ตาม selectedGames (ต้องมีทุกเกมที่เลือก)
  const filteredAccounts = useMemo(() => {
    if (selectedGames.length === 0) return accounts
    return accounts.filter(acc =>
      selectedGames.every(sg => acc.games?.some(g => g.id === sg.id))
    )
  }, [accounts, selectedGames])

  function selectGame(game: GameOption) {
    setSelectedGames(prev => [...prev, game])
    setSearchQuery('')
    setSuggestions([])
    setShowSuggestions(false)
  }

  function removeGame(id: number) {
    setSelectedGames(prev => prev.filter(g => g.id !== id))
  }

  return (
    <>
      <Header />

      {/* ช่องค้นหาเกม */}
      <div className="mb-8 max-w-2xl mx-auto">
        <div className="relative">
          {/* input รับชื่อเกมที่จะค้นหา */}
          <input
            type="text"
            placeholder="ค้นหาเกม... (เช่น gta, spiderman)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setShowSuggestions(suggestions.length > 0)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            className="w-full bg-card-bg border border-border rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:border-accent-blue"
          />

          {/* dropdown suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-2 bg-card-bg border border-border rounded-lg shadow-xl max-h-60 overflow-y-auto">
              {suggestions.map(game => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => selectGame(game)}
                  className="w-full px-4 py-3 text-left hover:bg-secondary-bg transition-colors text-text-primary"
                >
                  {game.title}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* tags เกมที่เลือกแล้ว */}
        {selectedGames.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedGames.map(game => (
              <div key={game.id} className="flex items-center gap-2 px-3 py-1.5 bg-accent-blue/20 border border-accent-blue/30 rounded-full text-sm">
                <span className="text-text-primary">{game.title}</span>
                {/* ปุ่ม X ลบ tag */}
                <button
                  type="button"
                  onClick={() => removeGame(game.id)}
                  className="text-text-secondary hover:text-red-400 transition-colors font-bold text-lg leading-none"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* แสดงจำนวนผลลัพธ์ */}
        {selectedGames.length > 0 && (
          <p className="mt-4 text-center text-text-secondary">
            พบ <span className="text-accent-blue font-bold">{filteredAccounts.length}</span> ไอดี
          </p>
        )}
      </div>

      <AccountGrid accounts={filteredAccounts} prices={prices} contactSettings={contactSettings} />
    </>
  )
}
