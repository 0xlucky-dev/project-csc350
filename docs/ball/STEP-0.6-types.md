# Step 0.6 — เขียน `packages/shared/src/types.ts`

**ไฟล์ที่ต้องแก้:** `packages/shared/src/types.ts`  
**ทำโดย:** บอล  
**เวลาประมาณ:** 15–20 นาที

---

## ทำอะไรใน step นี้?

เขียน TypeScript types ที่ทั้ง `apps/customer` และ `apps/admin` จะ import ไปใช้ร่วมกัน

เหตุผลที่ต้องแยกไว้ใน `packages/shared/`:
- ถ้าแก้ type ที่เดียว ทั้ง 2 apps ได้รับการอัพเดทพร้อมกัน
- ไม่ต้อง copy type เดิมซ้ำในหลายไฟล์

---

## เปิดไฟล์ที่ต้องแก้

เปิดไฟล์นี้ใน VS Code:

```
packages/shared/src/types.ts
```

ตอนนี้ไฟล์มีแค่ comment เปล่าๆ อยู่ ให้เขียนโค้ดต่อจาก comment นั้นได้เลย

---

## โค้ดที่ต้องเขียน — ทีละส่วน

### ส่วนที่ 1 — Union Types (4 บรรทัด)

**คัดลอกโค้ดนี้ลงไฟล์:**

```ts
export type AccountStatus = 'available' | 'rented'
export type RentalType = 'ps5_own' | 'ps5_shop' | 'ps4'
export type AdminRole = 'admin' | 'super_admin'
export type SettingDataType = 'string' | 'number' | 'boolean' | 'json'
```

**อธิบาย:**

`AccountStatus` — บอกว่าไอดีแต่ละตัวมีสถานะได้แค่ 2 อย่าง คือ `'available'` (ว่าง) หรือ `'rented'` (ถูกเช่าอยู่) ถ้าใครพยายามใส่ค่าอื่น TypeScript จะ error ทันที

`RentalType` — ประเภทการเช่ามี 3 แบบ: PS5 ส่วนตัว (`ps5_own`), PS5 ร้าน (`ps5_shop`), PS4 (`ps4`)

`AdminRole` — admin มี 2 ระดับ: `admin` (ทั่วไป) และ `super_admin` (มีสิทธิ์ลบ user อื่นได้)

`SettingDataType` — ตาราง settings ใน database เก็บค่าเป็น string ทั้งหมด แต่ field นี้บอกว่าค่าจริงๆ เป็น type อะไร

---

### ส่วนที่ 2 — Interface `Account`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 1:**

```ts
export interface Account {
  id: number
  account_number: string
  account_name: string | null
  status: AccountStatus
  rented_until: string | null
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
```

**อธิบาย:**

`id: number` — primary key ใน database เป็นตัวเลข

`account_number: string` — หมายเลขไอดี เช่น `"PS5-001"` เป็น string เพราะอาจมีตัวอักษร

`account_name: string | null` — ชื่อเล่นของไอดี อาจไม่มีก็ได้ เลยเป็น `null` ได้

`status: AccountStatus` — legacy field เก็บไว้เพื่อ backward compatibility

`rented_until: string | null` — legacy field เก็บวันหมดสัญญาเช่า ISO string

`notes: string | null` — หมายเหตุเพิ่มเติม เช่น "ไอดีนี้มีปัญหา" อาจไม่มีก็ได้

`price_ps5_own: number | null` — ราคาเช่า PS5 ส่วนตัว เป็น `null` ถ้าไอดีนี้ไม่รองรับ PS5 ส่วนตัว

`status_ps5_own: AccountStatus` — สถานะ PS5 ส่วนตัว ใช้ type `AccountStatus` ที่เพิ่งสร้างในส่วนที่ 1 (ค่าได้แค่ `'available'` หรือ `'rented'`)

`rented_until_ps5_own: string | null` — วันหมดสัญญาเช่า PS5 ส่วนตัว เก็บเป็น ISO string เช่น `"2025-06-01T00:00:00.000Z"` ถ้าไม่ได้เช่าอยู่จะเป็น `null`

`games: Game[]` — รายการเกมที่ไอดีนี้มี เป็น array ของ `Game` (interface ที่จะเขียนในส่วนถัดไป)

---

### ส่วนที่ 3 — Interface `Game`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 2:**

```ts
export interface Game {
  id: number
  title: string
  title_en: string | null
  image_url: string | null
  thumbnail_url: string | null
  playstation_url: string | null
  genre: string | null
}
```

**อธิบาย:**

`title: string` — ชื่อเกมภาษาไทย เช่น `"สไปเดอร์แมน 2"` ต้องมีเสมอ ไม่เป็น null

`title_en: string | null` — ชื่อภาษาอังกฤษ เช่น `"Spider-Man 2"` อาจไม่มีก็ได้

`image_url: string | null` — URL รูปภาพขนาดเต็ม อาจไม่มีก็ได้

`thumbnail_url: string | null` — URL รูปภาพขนาดเล็ก (ใช้แสดงใน grid) อาจไม่มีก็ได้

`playstation_url: string | null` — URL หน้าเกมบน PlayStation Store อาจไม่มีก็ได้

`genre: string | null` — ประเภทเกม เช่น `"Action"`, `"RPG"` อาจไม่มีก็ได้

---

### ส่วนที่ 4 — Interface `RentalPrice`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 3:**

```ts
export interface RentalPrice {
  id: number
  rental_type: RentalType
  price: number
  duration_days: number
  description: string | null
  is_active: boolean
}
```

**อธิบาย:**

`rental_type: RentalType` — ประเภทการเช่า ใช้ type `RentalType` จากส่วนที่ 1 (ค่าได้แค่ `'ps5_own'`, `'ps5_shop'`, `'ps4'`)

`price: number` — ราคาเป็นบาท เช่น `150`

`duration_days: number` — จำนวนวันที่เช่าได้ เช่น `7` (7 วัน)

`is_active: boolean` — ถ้าเป็น `false` แปลว่าราคานี้ถูกปิดใช้งานแล้ว จะไม่แสดงในหน้าลูกค้า

---

### ส่วนที่ 5 — Interface `ContactSettings`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 4:**

```ts
export interface ContactSettings {
  contact_url: string | null
  line_url: string | null
  facebook_url: string | null
}
```

**อธิบาย:**

เก็บ URL ติดต่อร้านทั้ง 3 ช่องทาง ทุก field เป็น `null` ได้เพราะร้านอาจไม่มีบางช่องทาง

`contact_url` — URL ติดต่อทั่วไป (fallback ถ้าไม่มี LINE/Facebook)

`line_url` — URL LINE เช่น `"https://line.me/ti/p/xxxxx"`

`facebook_url` — URL Facebook เช่น `"https://www.facebook.com/yourpage"`

---

### ส่วนที่ 6 — Interface `ApiSuccess<T>` และ `ApiError`

**คัดลอกโค้ดนี้ต่อจากส่วนที่ 5:**

```ts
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
```

**อธิบาย `ApiSuccess<T>`:**

`<T>` คือ Generic — แปลว่า "type ของ data จะเป็นอะไรก็ได้ ขึ้นอยู่กับตอนที่ใช้"

ตัวอย่างการใช้งานจริงใน API route:
```ts
// API ที่คืน Account หลายตัว
NextResponse<ApiSuccess<Account[]> | ApiError>
//                      ↑ T ถูกแทนด้วย Account[]

// API ที่คืน Game ตัวเดียว
NextResponse<ApiSuccess<Game> | ApiError>
//                      ↑ T ถูกแทนด้วย Game
```

`success: true` — เป็น literal type หมายความว่า field นี้มีค่าได้แค่ `true` เท่านั้น (ไม่ใช่ boolean ทั่วไป)

**อธิบาย `ApiError`:**

`success: false` — เหมือนกัน มีค่าได้แค่ `false`

`code: string` — รหัส error เช่น `'UNAUTHORIZED'`, `'NOT_FOUND'`, `'VALIDATION_ERROR'`

`message: string` — ข้อความ error ที่แสดงให้ผู้ใช้เห็น

`fields?: Record<string, string[]>` — มี `?` แปลว่า optional ไม่ต้องมีก็ได้ ใช้ตอน validation error เพื่อบอกว่า field ไหนผิด เช่น:
```ts
fields: {
  username: ['กรุณากรอก username'],
  password: ['รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร']
}
```

---

## ไฟล์สุดท้ายที่ควรได้

หลังเขียนครบทุกส่วน ไฟล์ `packages/shared/src/types.ts` ควรมีหน้าตาแบบนี้:

```ts
// packages/shared/src/types.ts
// หน้าที่: TypeScript types ที่ใช้ร่วมกันทั้ง customer และ admin app
// import ใช้ใน: apps/customer/src/app/api/**, apps/admin/src/app/api/**

// AccountStatus — สถานะของไอดี มีได้แค่ 2 ค่า
export type AccountStatus = 'available' | 'rented'

// RentalType — ประเภทการเช่า มีได้แค่ 3 ค่า
export type RentalType = 'ps5_own' | 'ps5_shop' | 'ps4'

// AdminRole — ระดับสิทธิ์ของ admin มีได้แค่ 2 ค่า
export type AdminRole = 'admin' | 'super_admin'

// SettingDataType — บอกว่าค่าใน settings table จริงๆ เป็น type อะไร
export type SettingDataType = 'string' | 'number' | 'boolean' | 'json'

// Account — ข้อมูลไอดี PlayStation 1 ตัว
// ใช้ใน: GET /api/accounts, GET /api/admin/accounts
export interface Account {
  id: number                           // primary key ใน database
  account_number: string               // หมายเลขไอดี เช่น "PS5-001"
  account_name: string | null          // ชื่อเล่น อาจไม่มีก็ได้
  status: AccountStatus                // legacy field เก็บไว้เพื่อ backward compatibility
  rented_until: string | null          // legacy field วันหมดสัญญาเช่า ISO string
  notes: string | null                 // หมายเหตุ เช่น "ไอดีนี้มีปัญหา" อาจไม่มีก็ได้
  price_ps5_own: number | null         // ราคาเช่า PS5 ส่วนตัว (null = ไม่รองรับ)
  price_ps5_shop: number | null        // ราคาเช่า PS5 ร้าน (null = ไม่รองรับ)
  price_ps4: number | null             // ราคาเช่า PS4 (null = ไม่รองรับ)
  status_ps5_own: AccountStatus        // สถานะ PS5 ส่วนตัว: 'available' หรือ 'rented'
  status_ps5_shop: AccountStatus       // สถานะ PS5 ร้าน: 'available' หรือ 'rented'
  status_ps4: AccountStatus            // สถานะ PS4: 'available' หรือ 'rented'
  rented_until_ps5_own: string | null  // วันหมดสัญญา PS5 ส่วนตัว เช่น "2025-06-01T00:00:00.000Z" (null = ไม่ได้เช่า)
  rented_until_ps5_shop: string | null // วันหมดสัญญา PS5 ร้าน (null = ไม่ได้เช่า)
  rented_until_ps4: string | null      // วันหมดสัญญา PS4 (null = ไม่ได้เช่า)
  games: Game[]                        // รายการเกมที่ไอดีนี้มี (array ของ Game ด้านล่าง)
}

// Game — ข้อมูลเกม 1 ชิ้น
// ใช้ใน: ใน Account.games[], GET /api/admin/games
export interface Game {
  id: number                      // primary key ใน database
  title: string                   // ชื่อเกมภาษาไทย เช่น "สไปเดอร์แมน 2" ต้องมีเสมอ
  title_en: string | null         // ชื่อภาษาอังกฤษ เช่น "Spider-Man 2" อาจไม่มีก็ได้
  image_url: string | null        // URL รูปภาพขนาดเต็ม อาจไม่มีก็ได้
  thumbnail_url: string | null    // URL รูปภาพขนาดเล็ก ใช้แสดงใน grid อาจไม่มีก็ได้
  playstation_url: string | null  // URL หน้าเกมบน PlayStation Store อาจไม่มีก็ได้
  genre: string | null            // ประเภทเกม เช่น "Action", "RPG" อาจไม่มีก็ได้
}

// RentalPrice — ราคาเช่ามาตรฐาน 1 รายการ
// ใช้ใน: GET /api/prices, GET /api/admin/prices
export interface RentalPrice {
  id: number                  // primary key ใน database
  rental_type: RentalType     // ประเภทการเช่า: 'ps5_own' | 'ps5_shop' | 'ps4'
  price: number               // ราคาเป็นบาท เช่น 150
  duration_days: number       // จำนวนวันที่เช่าได้ เช่น 7
  description: string | null  // คำอธิบายเพิ่มเติม อาจไม่มีก็ได้
  is_active: boolean          // false = ปิดใช้งาน จะไม่แสดงในหน้าลูกค้า
}

// ContactSettings — URL ติดต่อร้าน
// ใช้ใน: GET /api/settings/contact
export interface ContactSettings {
  contact_url: string | null   // URL ติดต่อทั่วไป (fallback ถ้าไม่มี LINE/Facebook)
  line_url: string | null      // URL LINE เช่น "https://line.me/ti/p/xxxxx"
  facebook_url: string | null  // URL Facebook เช่น "https://www.facebook.com/yourpage"
}

// ApiSuccess<T> — รูปแบบ response เมื่อ API สำเร็จ
// T คือ type ของ data เช่น ApiSuccess<Account[]> หรือ ApiSuccess<Game>
export interface ApiSuccess<T> {
  success: true  // literal true — ใช้แยกแยะกับ ApiError ใน TypeScript
  data: T        // ข้อมูลที่ API คืนกลับมา type ขึ้นอยู่กับ T
}

// ApiError — รูปแบบ response เมื่อ API error
export interface ApiError {
  success: false  // literal false — ใช้แยกแยะกับ ApiSuccess ใน TypeScript
  error: {
    code: string                       // รหัส error เช่น 'UNAUTHORIZED', 'NOT_FOUND'
    message: string                    // ข้อความแสดงให้ผู้ใช้เห็น
    fields?: Record<string, string[]>  // optional — มีแค่ตอน validation error บอกว่า field ไหนผิด
  }
}
```

---

## ตรวจสอบว่าถูกต้อง

เปิด terminal ใน VS Code แล้วรันคำสั่งนี้:

```bash
cd packages/shared
npx tsc --noEmit
```

**ถ้าไม่มี error ขึ้น** — ถูกต้อง ไปต่อได้เลย

**ถ้ามี error** — ส่วนใหญ่เกิดจาก:
- ลืม `export` หน้า type หรือ interface
- พิมพ์ชื่อ type ผิด เช่น `AccountStatus` แต่ดันพิมพ์ `accountStatus`
- ลืม `| null` ต่อท้าย field ที่ควรเป็น null ได้

---

## เมื่อทำเสร็จแล้ว

บอก Kiro ว่า "step 0.6 เสร็จแล้ว" จะได้รับ docs step ถัดไป → **Step 0.7 — validators.ts**
