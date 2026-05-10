// packages/shared/src/types.ts
// shared types ใช้ทั้ง customer และ admin

export type AccountStatus = 'available' | 'rented'
export type RentalType = 'ps5_own' | 'ps5_shop' | 'ps4'
export type AdminRole = 'user' | 'super_admin'
export type SettingDataType = 'string' | 'number' | 'boolean' | 'json'

// ข้อมูลไอดี
export interface Account {
  id: number
  account_number: string        // เช่น PS5-001
  account_name: string | null   // ชื่อเล่น ไม่มีก็ได้
  notes: string | null
  price_ps5_own: number | null  // null = ไม่รองรับ
  price_ps5_shop: number | null
  price_ps4: number | null
  status_ps5_own: AccountStatus
  status_ps5_shop: AccountStatus
  status_ps4: AccountStatus
  rented_until_ps5_own: string | null   // iso string, null ถ้าว่าง
  rented_until_ps5_shop: string | null
  rented_until_ps4: string | null
  games: Game[]
}

// ข้อมูลเกม
export interface Game {
  id: number
  title: string          // ชื่อหลัก
  title_en: string | null
  image_url: string | null
  thumbnail_url: string | null
  playstation_url: string | null
  genre: string | null
}

// ราคาเช่า
export interface RentalPrice {
  id: number
  rental_type: RentalType
  price: number
  duration_days: number
  description: string | null
  is_active: boolean  // false = ซ่อนจากหน้าลูกค้า
}

// url ติดต่อร้าน
export interface ContactSettings {
  contact_url: string | null
  line_url: string | null
  facebook_url: string | null
}

// response สำเร็จ — T คือ type ของ data
export interface ApiSuccess<T> {
  success: true
  data: T
}

// response error
export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>  // มีแค่ตอน validation error
  }
}
