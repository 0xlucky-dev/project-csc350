# แผนที่โปรเจค game-rental

> เปิดไฟล์นี้ก่อนเสมอเวลาอาจารย์ถามว่า "ไฟล์ไหนอยู่ที่ไหน"

---

## โครงสร้างไฟล์

```
game-rental/
│
├── prisma/
│   └── schema.prisma              → โครงสร้าง DB ทั้งหมด 6 ตาราง (ไผ่ ดูแล)
│
├── src/
│   ├── types/
│   │   └── index.ts               → TypeScript types ทั้งหมด (บอล ดูแล)
│   │
│   ├── validators/
│   │   └── index.ts               → Zod schema validate input ก่อนบันทึก DB (บอล ดูแล)
│   │
│   ├── lib/
│   │   ├── prisma.ts              → สร้าง PrismaClient เชื่อม SQLite (บอล ดูแล)
│   │   └── auth.ts                → sign/verify JWT token (บอล ดูแล)
│   │
│   ├── middleware.ts               → ตรวจ JWT ก่อนเข้า /dashboard และ /api/admin (บอล ดูแล)
│   │
│   ├── app/
│   │   ├── globals.css            → style หลัก + animation + glass effect (ตัส ดูแล)
│   │   ├── layout.tsx             → root layout โหลด font (ตัส ดูแล)
│   │   │
│   │   ├── (customer)/            ← หน้าฝั่งลูกค้า
│   │   │   ├── layout.tsx         → layout ลูกค้า ใส่ background + footer (ตัส ดูแล)
│   │   │   ├── page.tsx           → หน้าแรก ดึงข้อมูลแล้วส่งให้ AccountGridWithSearch (บอล fetch / ตัส UI)
│   │   │   └── detail/[id]/
│   │   │       └── page.tsx       → หน้ารายละเอียดไอดี (บอล fetch / ตัส UI)
│   │   │
│   │   ├── (admin)/               ← หน้าฝั่ง admin
│   │   │   ├── login/
│   │   │   │   └── page.tsx       → หน้า login form username/password (ไผ่ ดูแล)
│   │   │   └── dashboard/
│   │   │       ├── layout.tsx     → layout sidebar + topbar mobile (ไผ่ ดูแล)
│   │   │       ├── page.tsx       → หน้า overview สถิติ + รายการไอดี (ไผ่ ดูแล)
│   │   │       ├── accounts/
│   │   │       │   └── page.tsx   → จัดการไอดี CRUD + ค้นหา + เลือกเกม (ไผ่ ดูแล)
│   │   │       ├── games/
│   │   │       │   └── page.tsx   → จัดการเกม เพิ่ม/ลบ + ตารางเกม (ไผ่ ดูแล)
│   │   │       ├── prices/
│   │   │       │   └── page.tsx   → ตั้งราคาเช่า PS5/PS4 (ไผ่ ดูแล)
│   │   │       ├── settings/
│   │   │       │   └── page.tsx   → ตั้งค่าระบบ URL Line/Facebook (ไผ่ ดูแล)
│   │   │       └── users/
│   │   │           └── page.tsx   → จัดการ admin users (ไผ่ ดูแล)
│   │   │
│   │   └── api/                   ← API routes ทั้งหมด (บอล ดูแล)
│   │       ├── accounts/
│   │       │   └── route.ts       → GET /api/accounts (ลูกค้าดึงไอดีทั้งหมด)
│   │       ├── prices/
│   │       │   └── route.ts       → GET /api/prices (ราคาเช่า active)
│   │       ├── settings/
│   │       │   └── contact/
│   │       │       └── route.ts   → GET /api/settings/contact (URL ติดต่อ)
│   │       └── admin/
│   │           ├── auth/
│   │           │   └── route.ts   → POST /api/admin/auth (login → JWT)
│   │           ├── accounts/
│   │           │   ├── route.ts   → GET list / POST create account
│   │           │   └── [id]/
│   │           │       └── route.ts → PUT update / DELETE account
│   │           ├── games/
│   │           │   ├── route.ts   → GET list / POST create game
│   │           │   ├── [id]/
│   │           │   │   └── route.ts → DELETE game
│   │           │   └── search/
│   │           │       └── route.ts → GET ค้นหาเกม autocomplete
│   │           ├── prices/
│   │           │   ├── route.ts   → GET ราคาทั้งหมด (admin)
│   │           │   └── [id]/
│   │           │       └── route.ts → PUT แก้ราคา
│   │           ├── settings/
│   │           │   ├── route.ts   → GET settings ทั้งหมด
│   │           │   └── [key]/
│   │           │       └── route.ts → PUT แก้ค่า setting
│   │           └── users/
│   │               ├── route.ts   → GET list / POST create admin user
│   │               └── [id]/
│   │                   └── route.ts → PUT update / DELETE admin user
│   │
│   └── components/
│       ├── customer/              ← component ฝั่งลูกค้า (ตัส ดูแล)
│       │   ├── Header.tsx         → header + logo + hamburger mobile
│       │   ├── Footer.tsx         → footer ด้านล่าง
│       │   ├── HeroSection.tsx    → banner หน้าแรก logo ใหญ่ + ชื่อร้าน
│       │   ├── MobileDrawer.tsx   → เมนู slide-in mobile
│       │   └── account/
│       │       ├── AccountCard.tsx          → การ์ดไอดีแต่ละตัว
│       │       ├── AccountGrid.tsx          → grid แสดงการ์ดทั้งหมด
│       │       ├── AccountGridWithSearch.tsx → grid + ช่องค้นหาเกม
│       │       ├── GameGrid.tsx             → grid รูปเกมในไอดี
│       │       ├── GameThumbnail.tsx        → รูปเกมแต่ละชิ้น + hover title
│       │       ├── PriceStatusCard.tsx      → แสดงราคา + สถานะ + วันเหลือ
│       │       ├── StatusBadge.tsx          → badge ว่าง/ไม่ว่าง
│       │       └── ContactButton.tsx        → ปุ่มติดต่อ LINE/Facebook
│       │
│       └── (admin components อยู่ใน dashboard pages โดยตรง)
│
├── tailwind.config.ts             → สี theme ทั้งหมด (ตัส ดูแล)
├── next.config.js                 → config Next.js (บอล ดูแล)
├── .env.example                   → ตัวอย่าง env variables
└── path_tree.md                   → ไฟล์นี้ — แผนที่โปรเจค
```

---

## ตารางสรุป API

| Method | URL | หน้าที่ |
|--------|-----|---------|
| GET | /api/accounts | ดึงไอดีทั้งหมด (ลูกค้า) |
| GET | /api/prices | ดึงราคาเช่า |
| GET | /api/settings/contact | ดึง URL ติดต่อ |
| POST | /api/admin/auth | login admin |
| GET | /api/admin/accounts | ดึงไอดีทั้งหมด (admin) |
| POST | /api/admin/accounts | สร้างไอดีใหม่ |
| PUT | /api/admin/accounts/[id] | แก้ไขไอดี |
| DELETE | /api/admin/accounts/[id] | ลบไอดี |
| GET | /api/admin/games | ดึงเกมทั้งหมด |
| POST | /api/admin/games | เพิ่มเกม |
| DELETE | /api/admin/games/[id] | ลบเกม |
| GET | /api/admin/games/search?q= | ค้นหาเกม autocomplete |
| GET | /api/admin/prices | ดึงราคา (admin) |
| PUT | /api/admin/prices/[id] | แก้ราคา |
| GET | /api/admin/settings | ดึง settings |
| PUT | /api/admin/settings/[key] | แก้ setting |
| GET | /api/admin/users | ดึง admin users |
| POST | /api/admin/users | สร้าง admin user |
| PUT | /api/admin/users/[id] | แก้ admin user |
| DELETE | /api/admin/users/[id] | ลบ admin user |

---

## ตาราง Database (Prisma + SQLite)

| ตาราง | หน้าที่ |
|-------|---------|
| Account | ไอดี PS แต่ละตัว + ราคา + สถานะ |
| Game | เกมทั้งหมดในระบบ |
| AccountGame | เชื่อม Account กับ Game (many-to-many) |
| RentalPrice | ราคาเช่ามาตรฐาน PS5/PS4 |
| AdminUser | ข้อมูล admin สำหรับ login |
| Setting | ค่า config เช่น URL Line, Facebook |
