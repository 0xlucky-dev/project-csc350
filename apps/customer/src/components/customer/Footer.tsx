// src/components/customer/Footer.tsx
// footer ด้านล่าง — ชื่อร้านและ copyright
// ตัส ดูแลไฟล์นี้

export default function Footer() {
  return (
    <footer className="bg-secondary-bg border-t border-border py-6 px-4">
      <p className="text-center text-text-secondary text-sm">
        Game Rental &copy; {new Date().getFullYear()}
      </p>
    </footer>
  )
}
