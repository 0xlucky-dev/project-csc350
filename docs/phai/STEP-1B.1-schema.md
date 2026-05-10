# Step 1B.1 — เขียน `packages/shared/prisma/schema.prisma`

**ไฟล์ที่ต้องแก้:** `packages/shared/prisma/schema.prisma`  
**ทำโดย:** ไผ่  
**เวลาประมาณ:** 20–30 นาที

---

## ทำอะไรใน step นี้?

เขียน Prisma schema — บอกว่า database มีตารางอะไร แต่ละตารางมี column อะไรบ้าง

**Prisma schema ต่างจาก SQL ยังไง?**  
แทนที่จะเขียน `CREATE TABLE accounts (...)` เราเขียนเป็น TypeScript-like syntax แล้ว Prisma จะแปลงเป็น SQL ให้เอง และยังสร้าง TypeScript types ให้ด้วย

---

## เปิดไฟล์ที่ต้องแก้

```
packages/shared/prisma/schema.prisma
```

ตอนนี้ไฟล์มี `generator` และ `datasource` อยู่แล้ว ให้เขียน model ต่อจาก comment `// TODO ไผ่:` ได้เลย

---

## โค้ดที่ต้องเขียน — ทีละ model

### Model 1 — `Account` (ตารางไอดี PlayStation)

```prisma
model Account {
  id             Int      @id @default(autoincrement())
  accountNumber  String   @unique          // หมายเลขไอดี เช่น PS5-001
  accountName    String?                   // ชื่อเล่น ไม่มีก็ได้
  notes          String?

  // ราคาเช่าแต่ละประเภท — null = ไม่รองรับ
  pricePs5Own    Float?
  pricePs5Shop   Float?
  pricePs4       Float?

  // สถานะแต่ละประเภท
  statusPs5Own   String   @default("available")
  statusPs5Shop  String   @default("available")
  statusPs4      String   @default("available")

  // วันหมดสัญญา — null = ไม่ได้เช่า
  rentedUntilPs5Own   DateTime?
  rentedUntilPs5Shop  DateTime?
  rentedUntilPs4      DateTime?

  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  games  AccountGame[]  // relation ไปหา AccountGame
}
```

**อธิบาย:**

`@id @default(autoincrement())` — primary key เพิ่มเองอัตโนมัติ

`@unique` — ห้ามซ้ำ ถ้าใส่ account_number ซ้ำจะ error

`String?` — `?` หมายถึง optional (nullable) ไม่มีก็ได้

`@default("available")` — ค่า default ถ้าไม่ส่งมา

`@updatedAt` — Prisma อัพเดทเวลาให้อัตโนมัติทุกครั้งที่แก้ record

---

### Model 2 — `Game` (ตารางเกม)

```prisma
model Game {
  id             Int     @id @default(autoincrement())
  title          String  @unique   // ชื่อเกม ห้ามซ้ำ
  titleEn        String?
  imageUrl       String?
  thumbnailUrl   String?
  playstationUrl String?
  genre          String?

  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  accounts  AccountGame[]  // relation ไปหา AccountGame
}
```

---

### Model 3 — `AccountGame` (junction table เชื่อม Account กับ Game)

```prisma
// junction table — 1 account มีได้หลาย game, 1 game อยู่ได้หลาย account
model AccountGame {
  id         Int      @id @default(autoincrement())
  accountId  Int
  gameId     Int
  addedAt    DateTime @default(now())

  account  Account  @relation(fields: [accountId], references: [id], onDelete: Cascade)
  game     Game     @relation(fields: [gameId], references: [id], onDelete: Cascade)

  @@unique([accountId, gameId])  // คู่นี้ห้ามซ้ำ
}
```

**อธิบาย:**

`@relation(fields: [accountId], references: [id], onDelete: Cascade)` — บอกว่า `accountId` เชื่อมกับ `Account.id` และถ้าลบ Account จะลบ AccountGame ที่เกี่ยวข้องด้วย (Cascade)

`@@unique([accountId, gameId])` — `@@` หมายถึง constraint ระดับตาราง คู่ accountId+gameId ห้ามซ้ำ

---

### Model 4 — `RentalPrice` (ตารางราคาเช่า)

```prisma
model RentalPrice {
  id           Int     @id @default(autoincrement())
  rentalType   String  @unique   // 'ps5_own', 'ps5_shop', 'ps4'
  price        Float
  durationDays Int     @default(30)
  description  String?
  isActive     Boolean @default(true)

  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
}
```

---

### Model 5 — `AdminUser` (ตาราง admin)

```prisma
model AdminUser {
  id           Int      @id @default(autoincrement())
  username     String   @unique
  passwordHash String   // bcrypt hash ห้ามเก็บ plain text
  role         String   @default("user")   // 'user' หรือ 'super_admin'
  isActive     Boolean  @default(true)
  lastLogin    DateTime?

  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
}
```

---

### Model 6 — `Setting` (ตาราง settings)

```prisma
model Setting {
  id           Int     @id @default(autoincrement())
  settingKey   String  @unique   // เช่น 'line_url', 'facebook_url'
  settingValue String?           // ค่า null = ยังไม่ได้ตั้ง
  description  String?
  dataType     String  @default("string")  // 'string', 'number', 'boolean', 'json'

  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
}
```

---

## ไฟล์สุดท้ายที่ควรได้

```prisma
// packages/shared/prisma/schema.prisma
// โครงสร้าง database ทั้งหมด

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Account {
  id             Int      @id @default(autoincrement())
  accountNumber  String   @unique
  accountName    String?
  notes          String?
  pricePs5Own    Float?
  pricePs5Shop   Float?
  pricePs4       Float?
  statusPs5Own   String   @default("available")
  statusPs5Shop  String   @default("available")
  statusPs4      String   @default("available")
  rentedUntilPs5Own   DateTime?
  rentedUntilPs5Shop  DateTime?
  rentedUntilPs4      DateTime?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
  games  AccountGame[]
}

model Game {
  id             Int     @id @default(autoincrement())
  title          String  @unique
  titleEn        String?
  imageUrl       String?
  thumbnailUrl   String?
  playstationUrl String?
  genre          String?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
  accounts  AccountGame[]
}

model AccountGame {
  id         Int      @id @default(autoincrement())
  accountId  Int
  gameId     Int
  addedAt    DateTime @default(now())
  account  Account  @relation(fields: [accountId], references: [id], onDelete: Cascade)
  game     Game     @relation(fields: [gameId], references: [id], onDelete: Cascade)
  @@unique([accountId, gameId])
}

model RentalPrice {
  id           Int     @id @default(autoincrement())
  rentalType   String  @unique
  price        Float
  durationDays Int     @default(30)
  description  String?
  isActive     Boolean @default(true)
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
}

model AdminUser {
  id           Int      @id @default(autoincrement())
  username     String   @unique
  passwordHash String
  role         String   @default("user")
  isActive     Boolean  @default(true)
  lastLogin    DateTime?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
}

model Setting {
  id           Int     @id @default(autoincrement())
  settingKey   String  @unique
  settingValue String?
  description  String?
  dataType     String  @default("string")
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
}
```

---

## เมื่อทำเสร็จแล้ว

```bash
git add packages/shared/prisma/schema.prisma
git commit -m "phai: step 1B.1 schema done"
git push
```

แล้วไปต่อ → **[Step 1B.2 — prisma migrate](./STEP-1B.2-migrate.md)**
