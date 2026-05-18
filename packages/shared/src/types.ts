// packages/shared/src/types.ts
// TypeScript types ที่ใช้ร่วมกันทั้ง customer และ admin app

export type AccountStatus = 'available' | 'rented'
export type RentalType = 'ps5_own' | 'ps5_shop' | 'ps4'
export type AdminRole = 'admin' | 'super_admin'
export type SettingDataType = 'string' | 'number' | 'boolean' | 'json'

export interface Account {
  id: number
  account_number: string  // เช่น PS5-001
  account_name: string | null  // ชื่อเล่น ไม่มีก็ได้
  status: AccountStatus  // legacy field
  rented_until: string | null  // legacy field
  notes: string | null
  price_ps5_own: number | null  // null = ไม่รองรับ
  price_ps5_shop: number | null
  price_ps4: number | null
  status_ps5_own: AccountStatus
  status_ps5_shop: AccountStatus
  status_ps4: AccountStatus
  rented_until_ps5_own: string | null  // ISO string, null ถ้าว่าง
  rented_until_ps5_shop: string | null
  rented_until_ps4: string | null
  games: Game[]
}

export interface Game {
  id: number
  title: string
  title_en: string | null
  image_url: string | null
  thumbnail_url: string | null
  playstation_url: string | null
  genre: string | null
}

export interface RentalPrice {
  id: number
  rental_type: RentalType
  price: number
  duration_days: number
  description: string | null
  is_active: boolean
}

export interface ContactSettings {
  contact_url: string | null
  line_url: string | null
  facebook_url: string | null
}

export interface ApiSuccess<T> {
  success: true
  data: T
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>
  }
}
