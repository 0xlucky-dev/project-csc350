# RULES — Game Rental Project

## กฎการเขียนโค้ด

### 1. ทุกไฟล์ต้องมี comment header

บรรทัดแรกของทุกไฟล์ต้องบอก path และหน้าที่ของไฟล์:

```ts
// apps/admin/src/lib/jwt.ts
// jwt สำหรับ admin
```

---

### 2. comment ในโค้ดต้องเขียนแบบเป็นธรรมชาติ ไม่ใช่ AI เขียน

**สไตล์ที่ต้องการ:**
- ห้วนๆ บ้าง ยาวบ้าง ผสมกันไป
- ไม่ต้องครบทุก field ถ้า field ชื่อชัดอยู่แล้ว
- พิมพ์ผิดเล็กน้อยได้ ไม่ต้องเพอร์เฟค
- ใช้ภาษาพูดได้ เช่น "เอาไว้เช็ค", "แค่นี้พอ", "อย่าลืมเปลี่ยนตอน prod"

**ตัวอย่างที่ดี:**
```ts
export interface Account {
  id: number           // pk
  account_number: string  // เช่น PS5-001
  account_name: string | null  // ชื่อเล่น ไม่มีก็ได้
  notes: string | null
  price_ps5_own: number | null  // null = ไม่รองรับ
  status_ps5_own: AccountStatus  // available หรือ rented
  rented_until_ps5_own: string | null  // iso string, null ถ้าว่าง
  games: Game[]
}
```

```ts
// เอาไว้ sign token ตอน login สำเร็จ
// iat/exp คำนวณเองไม่ต้องส่งมา
export async function signToken(
  payload: Omit<AdminJWTPayload, 'iat' | 'exp'>
): Promise<string> {
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + 86400  // 24 ชม.
  ...
}
```

**ตัวอย่างที่ไม่ต้องการ (ดู AI เกินไป):**
```ts
export interface Account {
  id: number              // primary key ใน database
  account_number: string  // หมายเลขไอดี เช่น "PS5-001"
  account_name: string | null  // ชื่อเล่นของไอดี อาจไม่มีก็ได้ เลยเป็น null ได้
}
```

---

### 3. ฟังก์ชั่นสำคัญควรมี comment บอกว่าทำอะไร

ไม่ต้องทุกฟังก์ชั่น แค่ตัวที่ไม่ชัดเจนจากชื่อ:

```ts
// verify token — คืน null ถ้า invalid หรือหมดอายุ
export async function verifyToken(token: string): Promise<AdminJWTPayload | null> {
```

---

### 4. API route บอก method กับ path ไว้ด้านบน

```ts
// GET /api/accounts
export async function GET() {
```

---

### 5. กฎการเขียน docs สอน (STEP-*.md)

เมื่อสร้าง docs สอนทุก step ต้องมีครบ:
- บอกว่าต้องเปิดไฟล์ไหน
- โค้ดจริงที่ต้องเขียน พร้อม comment แบบเป็นธรรมชาติตามข้อ 2
- อธิบายส่วนที่ซับซ้อนแยกออกมาใต้โค้ด
- วิธีตรวจสอบว่าถูกต้อง
