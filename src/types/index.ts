// src/types/index.ts
// TypeScript types ทั้งหมดที่ใช้ในโปรเจค
// บอล ดูแลไฟล์นี้

export type AccountStatus = 'available' | 'rented'
export type RentalType = 'ps5_own' | 'ps5_shop' | 'ps4'

// ข้อมูลไอดี PlayStation 1 ตัว
export interface Account {
  id: number
  account_number: string
  notes: string | null
  price_ps5_own: number | null
  price_ps5_shop: number | null
  price_ps4: number | null
  status_ps5_own: AccountStatus
  status_ps5_shop: AccountStatus
  status_ps4: AccountStatus
  rented_until_ps5_own: string | null
  rented_until_ps5_shop: string | null
  rented_until_ps4: string | null
  games: Game[]
}

// ข้อมูลเกม 1 เกม
export interface Game {
  id: number
  title: string
  title_en: string | null
  image_url: string | null
  thumbnail_url: string | null
  playstation_url: string | null
  genre: string | null
}

// ราคาเช่ามาตรฐาน
export interface RentalPrice {
  id: number
  rental_type: RentalType
  price: number
  duration_days: number
  description: string | null
  is_active: boolean
}

// ค่า contact settings (URL ติดต่อ)
export interface ContactSettings {
  contact_url: string | null
  line_url: string | null
  facebook_url: string | null
}

// รูปแบบ response เมื่อ API สำเร็จ
export interface ApiSuccess<T> {
  success: true
  data: T
}

// รูปแบบ response เมื่อ API error
export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>
  }
}
