# STEP 1A.2 — Footer Component

## เปิดไฟล์

`apps/customer/src/components/Footer.tsx`

## โค้ดที่ต้องเขียน

```tsx
// apps/customer/src/components/Footer.tsx
// Site footer — ชื่อร้านและ copyright

export default function Footer() {
  return (
    <footer className="bg-secondary-bg border-t border-border py-6 px-4">
      <p className="text-center text-text-secondary text-sm">
        NINJA SHOP &copy; 2024
      </p>
    </footer>
  )
}
```

## อธิบาย

- **ง่ายมาก**: แค่แสดงชื่อร้าน + copyright
- **bg-secondary-bg**: สีพื้นหลังเข้มกว่า background หน่อย
- **border-t**: เส้นบนบาง

## ตรวจสอบ

1. บันทึกไฟล์
2. ไม่มี error
