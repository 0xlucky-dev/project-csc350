# Tus — Customer UI Components

## ภาพรวม

Tus รับผิดชอบ **Customer Website UI** ทั้งหมด (port 7000)

---

## Steps ทั้งหมด

### Phase 1A.1 - 1A.15 (ทำได้เลย ไม่ต้องรอใคร)

1. **STEP-1A.1**: Header component
2. **STEP-1A.2**: Footer component
3. **STEP-1A.3**: HeroSection component
4. **STEP-1A.4**: MobileDrawer component
5. **STEP-1A.5**: StatusBadge component
6. **STEP-1A.6**: GameThumbnail component
7. **STEP-1A.7**: GameGrid component
8. **STEP-1A.8**: PriceStatusCard component
9. **STEP-1A.9**: PricingTable component
10. **STEP-1A.10**: ContactButton component
11. **STEP-1A.11**: AccountCard component
12. **STEP-1A.12**: AccountGrid component
13. **STEP-1A.13**: AccountGridWithSearch component
14. **STEP-1A.14**: Customer layout + globals.css
15. **STEP-1A.15**: Customer home page (stub data)

### Phase 1A.16 (รอ Ball)

16. **STEP-1A.16**: เชื่อม API จริง ⚠️ รอ Ball รัน `prisma generate`

### Phase 1A.17 (ทำหลัง 1A.16)

17. **STEP-1A.17**: หน้ารายละเอียดไอดี (`/detail/[game_id]`)

---

## วิธีทำ

1. Clone โปรเจคจาก GitHub
2. ทำ step 1A.1 ถึง 1A.15 ตามลำดับ
3. Push code ได้เรื่อยๆ ระหว่างทำ
4. รอ Ball แจ้งว่า `prisma generate` เสร็จ
5. ทำ step 1A.16 (เชื่อม API)
6. Push code final

---

## ตรวจสอบ

หลังทำ step 1A.15 เสร็จ:

```bash
npm run dev
```

เปิด http://localhost:7000 ควรเห็น:
- Hero section พร้อม logo
- Search bar
- 2 account cards (stub data)
- ปุ่ม LINE + Facebook

---

## Files ที่สร้าง

```
apps/customer/src/
├── components/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── HeroSection.tsx
│   ├── MobileDrawer.tsx
│   └── account/
│       ├── StatusBadge.tsx
│       ├── GameThumbnail.tsx
│       ├── GameGrid.tsx
│       ├── PriceStatusCard.tsx
│       ├── PricingTable.tsx
│       ├── ContactButton.tsx
│       ├── AccountCard.tsx
│       ├── AccountGrid.tsx
│       └── AccountGridWithSearch.tsx
└── app/
    ├── layout.tsx
    ├── globals.css
    └── page.tsx
```
